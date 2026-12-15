// Package extract loads CUE modules and builds a documentation catalog.
package extract

import (
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"

	"cuelang.org/go/cue"
	"cuelang.org/go/cue/ast"
	"cuelang.org/go/cue/build"
	"cuelang.org/go/cue/cuecontext"
	"cuelang.org/go/cue/format"
	"cuelang.org/go/cue/load"
	"cuelang.org/go/mod/modfile"

	"github.com/salotz/cuedoc/internal/catalog"
)

// cuedocMetaFile is the conventional package-meta file. Its package
// comment is Package.Doc. Schema files keep their own comments.
// CUE does not load `_*.cue`, so this cannot be `_cuedoc.cue`.
const cuedocMetaFile = "cuedoc.cue"

// Modules extracts every package under the given CUE module roots.
//
// When several roots depend on each other, replaces are applied as an
// in-memory cue.mod/local-module.cue overlay. Nothing is written next
// to the sources.
func Modules(roots []string) (*catalog.Catalog, error) {
	if len(roots) == 0 {
		return nil, fmt.Errorf("no module roots")
	}
	absRoots := make([]string, 0, len(roots))
	known := make(map[string]string, len(roots))
	files := make(map[string]*modfile.File, len(roots))
	modBytes := make(map[string][]byte, len(roots))
	for _, root := range roots {
		abs, err := absModuleRoot(root)
		if err != nil {
			return nil, err
		}
		data, mf, err := loadModuleFile(abs)
		if err != nil {
			return nil, err
		}
		absRoots = append(absRoots, abs)
		known[mf.ModuleRootPath()] = abs
		files[abs] = mf
		modBytes[abs] = data
	}

	ctx := cuecontext.New()
	byImport := map[string]catalog.Package{}
	mods := make([]catalog.Module, 0, len(absRoots))
	for _, abs := range absRoots {
		overlay, err := overlayLocalReplaces(abs, files[abs], known)
		if err != nil {
			return nil, err
		}
		pkgs, err := loadModule(ctx, abs, overlay)
		if err != nil {
			return nil, err
		}
		for _, pkg := range pkgs {
			byImport[pkg.ImportPath] = pkg
		}
		mod := catalogModule(ctx, files[abs], modBytes[abs])
		modFiles, err := collectModuleFiles(abs, modBytes[abs])
		if err != nil {
			return nil, fmt.Errorf("%s: module files: %w", abs, err)
		}
		mod.Files = modFiles
		mods = append(mods, mod)
	}

	out := &catalog.Catalog{
		APIVersion: catalog.APIVersion,
		Kind:       catalog.Kind,
		Modules:    mods,
		Packages:   make([]catalog.Package, 0, len(byImport)),
	}
	for _, pkg := range byImport {
		out.Packages = append(out.Packages, pkg)
	}
	sort.Slice(out.Modules, func(i, j int) bool {
		return out.Modules[i].Path < out.Modules[j].Path
	})
	sort.Slice(out.Packages, func(i, j int) bool {
		return out.Packages[i].ImportPath < out.Packages[j].ImportPath
	})
	return out, nil
}

func collectModuleFiles(root string, moduleCue []byte) ([]catalog.ModuleFile, error) {
	out := []catalog.ModuleFile{{
		Path:   "cue.mod/module.cue",
		Source: string(moduleCue),
	}}
	err := filepath.WalkDir(root, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, err := filepath.Rel(root, path)
		if err != nil {
			return err
		}
		relSlash := filepath.ToSlash(rel)
		name := d.Name()
		if d.IsDir() {
			if relSlash == "." {
				return nil
			}
			if name == "cue.mod" || name == ".git" || name == ".local" || name == "node_modules" {
				return filepath.SkipDir
			}
			return nil
		}
		if !strings.HasSuffix(strings.ToLower(name), ".cue") {
			return nil
		}
		data, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		out = append(out, catalog.ModuleFile{
			Path:   relSlash,
			Source: string(data),
		})
		return nil
	})
	if err != nil {
		return nil, err
	}
	sort.Slice(out, func(i, j int) bool {
		return out[i].Path < out[j].Path
	})
	return out, nil
}

func catalogModule(ctx *cue.Context, mf *modfile.File, data []byte) catalog.Module {
	mod := catalog.Module{
		Path:        mf.ModuleRootPath(),
		Description: moduleDescription(ctx, data),
	}
	if mf.Language != nil {
		mod.LanguageVersion = mf.Language.Version
	}
	if mf.Source != nil {
		mod.SourceKind = mf.Source.Kind
	}
	for path, dep := range mf.Deps {
		if dep == nil {
			continue
		}
		mod.Deps = append(mod.Deps, catalog.ModuleDep{
			Path:    path,
			Version: dep.Version,
		})
	}
	sort.Slice(mod.Deps, func(i, j int) bool {
		return mod.Deps[i].Path < mod.Deps[j].Path
	})
	return mod
}

// moduleDescription reads cue.mod/module.cue `description`.
// The CUE schema allows the field; cuelang.org/go's File type
// does not, so modfile.Parse drops it.
func moduleDescription(ctx *cue.Context, data []byte) string {
	if ctx == nil || len(data) == 0 {
		return ""
	}
	v := ctx.CompileBytes(data)
	if v.Err() != nil {
		return ""
	}
	d := v.LookupPath(cue.ParsePath("description"))
	if !d.Exists() {
		return ""
	}
	s, err := d.String()
	if err != nil {
		return ""
	}
	return strings.TrimSpace(s)
}

func loadModule(ctx *cue.Context, moduleRoot string, overlay map[string]load.Source) ([]catalog.Package, error) {
	cfg := &load.Config{
		Dir:        moduleRoot,
		ModuleRoot: moduleRoot,
		Overlay:    overlay,
		Env:        registryEnv(),
	}
	insts := load.Instances([]string{"./..."}, cfg)
	if len(insts) == 0 {
		return nil, fmt.Errorf("%s: no CUE packages", moduleRoot)
	}
	var pkgs []catalog.Package
	for _, inst := range insts {
		if inst.Err != nil {
			return nil, fmt.Errorf("load %s: %w", inst.ImportPath, inst.Err)
		}
		if inst.PkgName == "" || inst.PkgName == "_" {
			continue
		}
		if !dirInRoot(inst.Dir, moduleRoot) {
			continue
		}
		pkg, err := packageFromInstance(ctx, moduleRoot, inst)
		if err != nil {
			return nil, err
		}
		pkgs = append(pkgs, pkg)
	}
	if len(pkgs) == 0 {
		return nil, fmt.Errorf("%s: no CUE packages", moduleRoot)
	}
	return pkgs, nil
}

func packageFromInstance(ctx *cue.Context, moduleRoot string, inst *build.Instance) (catalog.Package, error) {
	val := ctx.BuildInstance(inst)
	if err := val.Err(); err != nil {
		return catalog.Package{}, fmt.Errorf("build %s: %w", inst.ImportPath, err)
	}
	rel := ""
	if inst.Dir != "" {
		if r, err := filepath.Rel(moduleRoot, inst.Dir); err == nil && r != "." {
			rel = filepath.ToSlash(r)
		}
	}
	pkg := catalog.Package{
		ImportPath: bareModulePath(inst.ImportPath),
		Module:     bareModulePath(inst.Module),
		Name:       inst.PkgName,
		Dir:        rel,
		Doc:        packageDoc(inst),
		Files:      schemaFiles(inst),
		Imports:    packageImports(inst),
	}
	iter, err := val.Fields(cue.Definitions(true), cue.Hidden(true), cue.Optional(true), cue.Docs(true))
	if err != nil {
		return pkg, fmt.Errorf("%s: fields: %w", inst.ImportPath, err)
	}
	var cuedocField cue.Value
	for iter.Next() {
		sel := iter.Selector()
		field := iter.Value()
		name := selectorName(sel)
		switch {
		case sel.Type().IsHidden() && name == "_cuedoc":
			cuedocField = field
		case sel.IsDefinition():
			pkg.Definitions = append(pkg.Definitions, definitionFrom(sel, field, inst.Dir))
		}
	}
	if cuedocField.Exists() {
		pkg.Examples = examplesFromCuedoc(cuedocField)
		attachFileExamples(&pkg, fileExamplesByStem(cuedocField))
	}
	fillFileSources(inst.Dir, &pkg)
	sort.Slice(pkg.Definitions, func(i, j int) bool {
		return pkg.Definitions[i].Name < pkg.Definitions[j].Name
	})
	sort.Slice(pkg.Examples, func(i, j int) bool {
		return pkg.Examples[i].Name < pkg.Examples[j].Name
	})
	sort.Slice(pkg.Files, func(i, j int) bool {
		return pkg.Files[i].Path < pkg.Files[j].Path
	})
	attachExamples(&pkg)
	return pkg, nil
}

func definitionFrom(sel cue.Selector, v cue.Value, instDir string) catalog.Definition {
	def := catalog.Definition{
		Name: selectorName(sel),
		Doc:  commentText(v.Doc()),
		Kind: kindName(v),
		Cue:  cueSrc(v),
		File: valueRelFile(instDir, v),
		Line: valueLine(v),
	}
	if !strings.HasPrefix(def.Name, "#") {
		def.Name = "#" + def.Name
	}
	if v.IncompleteKind() != cue.StructKind {
		return def
	}
	iter, err := v.Fields(cue.Definitions(true), cue.Optional(true), cue.Docs(true))
	if err != nil {
		return def
	}
	for iter.Next() {
		fs := iter.Selector()
		fv := iter.Value()
		f := catalog.Field{
			Name:       selectorName(fs),
			Optional:   iter.IsOptional(),
			Definition: fs.IsDefinition(),
			Doc:        commentText(fv.Doc()),
			Kind:       kindName(fv),
			Cue:        cueSrc(fv),
		}
		if f.Definition && !strings.HasPrefix(f.Name, "#") {
			f.Name = "#" + f.Name
		}
		def.Fields = append(def.Fields, f)
	}
	return def
}

func examplesFromCuedoc(v cue.Value) []catalog.Example {
	ex := v.LookupPath(cue.ParsePath("examples"))
	if !ex.Exists() {
		return nil
	}
	return examplesFrom(ex)
}

func fileExamplesByStem(v cue.Value) map[string][]catalog.Example {
	files := v.LookupPath(cue.ParsePath("files"))
	if !files.Exists() {
		return nil
	}
	iter, err := files.Fields(cue.Optional(true), cue.Docs(true))
	if err != nil {
		return nil
	}
	out := map[string][]catalog.Example{}
	for iter.Next() {
		stem := selectorName(iter.Selector())
		ex := iter.Value().LookupPath(cue.ParsePath("examples"))
		if !ex.Exists() {
			continue
		}
		out[stem] = examplesFrom(ex)
	}
	return out
}

func fillFileSources(instDir string, pkg *catalog.Package) {
	seen := map[string]int{}
	for i := range pkg.Files {
		seen[pkg.Files[i].Path] = i
		if pkg.Files[i].Source == "" && pkg.Files[i].Path != "" {
			pkg.Files[i].Source = readCueSource(filepath.Join(instDir, pkg.Files[i].Path))
		}
	}
	for _, def := range pkg.Definitions {
		if def.File == "" {
			continue
		}
		if _, ok := seen[def.File]; ok {
			continue
		}
		pkg.Files = append(pkg.Files, catalog.File{
			Path:   def.File,
			Source: readCueSource(filepath.Join(instDir, def.File)),
		})
		seen[def.File] = len(pkg.Files) - 1
	}
}

func attachFileExamples(pkg *catalog.Package, byStem map[string][]catalog.Example) {
	if len(byStem) == 0 {
		return
	}
	used := map[string]bool{}
	for i := range pkg.Files {
		stem := strings.TrimSuffix(filepath.Base(pkg.Files[i].Path), ".cue")
		ex, ok := byStem[stem]
		if !ok {
			continue
		}
		pkg.Files[i].Examples = ex
		used[stem] = true
	}
	for stem, ex := range byStem {
		if used[stem] {
			continue
		}
		pkg.Files = append(pkg.Files, catalog.File{
			Path:     stem + ".cue",
			Examples: ex,
		})
	}
}

func examplesFrom(v cue.Value) []catalog.Example {
	iter, err := v.Fields(cue.Optional(true), cue.Docs(true))
	if err != nil {
		return nil
	}
	var out []catalog.Example
	for iter.Next() {
		sel := iter.Selector()
		ev := iter.Value()
		src := cueSrc(ev)
		def := exampleDefFromValue(ev)
		if def != "" && !strings.Contains(src, def) {
			src = def + " & " + src
		}
		out = append(out, catalog.Example{
			Name: selectorName(sel),
			Doc:  commentText(ev.Doc()),
			Cue:  src,
			Def:  def,
		})
	}
	return out
}

func exampleDefFromValue(v cue.Value) string {
	if name := refDefName(v); name != "" {
		return name
	}
	op, vals := v.Expr()
	if op == cue.AndOp {
		for _, c := range vals {
			if name := exampleDefFromValue(c); name != "" {
				return name
			}
		}
	}
	return exampleDefName(cueSrc(v))
}

func refDefName(v cue.Value) string {
	_, path := v.ReferencePath()
	sels := path.Selectors()
	for i := len(sels) - 1; i >= 0; i-- {
		sel := sels[i]
		if !sel.IsDefinition() {
			continue
		}
		name := selectorName(sel)
		if !strings.HasPrefix(name, "#") {
			name = "#" + name
		}
		return name
	}
	return ""
}

func attachExamples(pkg *catalog.Package) {
	byName := make(map[string]int, len(pkg.Definitions))
	for i, def := range pkg.Definitions {
		byName[def.Name] = i
	}
	bind := func(examples []catalog.Example) []catalog.Example {
		for i := range examples {
			def := exampleDefName(examples[i].Cue)
			examples[i].Def = def
			j, ok := byName[def]
			if !ok {
				continue
			}
			pkg.Definitions[j].Examples = append(pkg.Definitions[j].Examples, examples[i])
		}
		return examples
	}
	pkg.Examples = bind(pkg.Examples)
	for i := range pkg.Files {
		pkg.Files[i].Examples = bind(pkg.Files[i].Examples)
	}
}

func exampleDefName(src string) string {
	inStr := false
	for i := 0; i < len(src); i++ {
		c := src[i]
		if inStr {
			if c == '\\' {
				i++
				continue
			}
			if c == '"' {
				inStr = false
			}
			continue
		}
		if c == '"' {
			inStr = true
			continue
		}
		if c == '#' && i+1 < len(src) && isIdentStart(src[i+1]) {
			j := i + 2
			for j < len(src) && isIdentCont(src[j]) {
				j++
			}
			return src[i:j]
		}
	}
	return ""
}

func isIdentStart(c byte) bool {
	return c >= 'A' && c <= 'Z' || c >= 'a' && c <= 'z'
}

func isIdentCont(c byte) bool {
	return isIdentStart(c) || c >= '0' && c <= '9' || c == '_'
}

func packageDoc(inst *build.Instance) string {
	for _, f := range inst.Files {
		if filepath.Base(f.Filename) == cuedocMetaFile {
			return fileCommentDoc(f)
		}
	}
	return ""
}

func schemaFiles(inst *build.Instance) []catalog.File {
	var out []catalog.File
	for _, f := range inst.Files {
		if filepath.Base(f.Filename) == cuedocMetaFile {
			continue
		}
		path := astFilePath(inst.Dir, f)
		if path == "" {
			continue
		}
		out = append(out, catalog.File{
			Path:   path,
			Doc:    fileCommentDoc(f),
			Source: readCueSource(f.Filename),
		})
	}
	return out
}

func fileCommentDoc(f *ast.File) string {
	var parts []string
	seen := map[string]bool{}
	add := func(s string) {
		s = strings.TrimSpace(s)
		if s == "" || seen[s] {
			return
		}
		seen[s] = true
		parts = append(parts, s)
	}
	for _, cg := range f.Comments() {
		if cg.Doc {
			add(cg.Text())
		}
	}
	for _, d := range f.Preamble() {
		pkg, ok := d.(*ast.Package)
		if !ok {
			continue
		}
		add(commentText(ast.Comments(pkg)))
	}
	return strings.Join(parts, "\n\n")
}

func astFilePath(instDir string, f *ast.File) string {
	return relCuePath(instDir, f.Filename)
}

func valueRelFile(instDir string, v cue.Value) string {
	n := v.Source()
	if n == nil {
		return ""
	}
	return relCuePath(instDir, n.Pos().Filename())
}

func valueLine(v cue.Value) int {
	n := v.Source()
	if n == nil {
		return 0
	}
	return n.Pos().Line()
}

func readCueSource(filename string) string {
	if filename == "" || filename == "-" {
		return ""
	}
	b, err := os.ReadFile(filename)
	if err != nil {
		return ""
	}
	return string(b)
}

func relCuePath(instDir, filename string) string {
	if filename == "" || filename == "-" {
		return ""
	}
	if instDir != "" {
		if rel, err := filepath.Rel(instDir, filename); err == nil && !strings.HasPrefix(rel, "..") {
			return filepath.ToSlash(rel)
		}
	}
	return filepath.ToSlash(filepath.Base(filename))
}

func packageImports(inst *build.Instance) []catalog.Import {
	seen := map[string]bool{}
	var out []catalog.Import
	for _, f := range inst.Files {
		for spec := range f.ImportSpecs() {
			if spec.Path == nil {
				continue
			}
			path, err := strconv.Unquote(spec.Path.Value)
			if err != nil {
				path = spec.Path.Value
			}
			if seen[path] {
				continue
			}
			seen[path] = true
			imp := catalog.Import{Path: path}
			if spec.Name != nil {
				imp.Alias = spec.Name.Name
			}
			out = append(out, imp)
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Path < out[j].Path })
	return out
}

func commentText(groups []*ast.CommentGroup) string {
	var parts []string
	for _, g := range groups {
		t := strings.TrimSpace(g.Text())
		if t != "" {
			parts = append(parts, t)
		}
	}
	return strings.Join(parts, "\n\n")
}

func cueSrc(v cue.Value) string {
	if n := sourceExpr(v); n != nil {
		if s := printDocSyntax(v, n); s != "" {
			return s
		}
	}
	n := v.Syntax(cue.Raw(), cue.Optional(true), cue.Definitions(true))
	if s := printDocSyntax(v, n); s != "" {
		return s
	}
	return strings.TrimSpace(fmt.Sprint(v))
}

// sourceExpr is the expression as written, without the field label.
func sourceExpr(v cue.Value) ast.Expr {
	switch n := v.Source().(type) {
	case *ast.Field:
		return n.Value
	case ast.Expr:
		return n
	default:
		return nil
	}
}

// printDocSyntax keeps references to other definitions (#ISBN10 | #ISBN13)
// and only evaluates hidden helpers (_isbn10) on leaf constraints.
func printDocSyntax(v cue.Value, n ast.Node) string {
	if shouldExpandHidden(v, n) {
		n = v.Syntax(cue.Final())
	}
	return formatNode(n)
}

func shouldExpandHidden(v cue.Value, n ast.Node) bool {
	if n == nil {
		return false
	}
	if v.IncompleteKind() == cue.StructKind {
		return false
	}
	return hasHiddenOrInterp(n) && !hasDefinitionRef(n)
}

func hasDefinitionRef(n ast.Node) bool {
	found := false
	ast.Walk(n, func(n ast.Node) bool {
		id, ok := n.(*ast.Ident)
		if ok && strings.HasPrefix(id.Name, "#") {
			found = true
			return false
		}
		return !found
	}, nil)
	return found
}

func hasHiddenOrInterp(n ast.Node) bool {
	found := false
	ast.Walk(n, func(n ast.Node) bool {
		switch x := n.(type) {
		case *ast.Interpolation:
			found = true
			return false
		case *ast.Ident:
			if strings.HasPrefix(x.Name, "_") && x.Name != "_" {
				found = true
				return false
			}
		}
		return !found
	}, nil)
	return found
}

func formatNode(n ast.Node) string {
	if n == nil {
		return ""
	}
	type held struct {
		n  ast.Node
		cg []*ast.CommentGroup
	}
	var saved []held
	ast.Walk(n, func(n ast.Node) bool {
		cg := ast.Comments(n)
		if len(cg) == 0 {
			return true
		}
		saved = append(saved, held{n, cg})
		ast.SetComments(n, nil)
		return true
	}, nil)
	defer func() {
		for i := len(saved) - 1; i >= 0; i-- {
			ast.SetComments(saved[i].n, saved[i].cg)
		}
	}()
	b, err := format.Node(n)
	if err != nil {
		return ""
	}
	s := strings.TrimSpace(string(b))
	if strings.HasPrefix(s, "_|_") {
		return ""
	}
	return s
}

func bareModulePath(p string) string {
	prefix, _, ok := ast.SplitPackageVersion(p)
	if ok {
		return prefix
	}
	return p
}

func selectorName(sel cue.Selector) string {
	s := sel.String()
	s = strings.TrimSuffix(s, "?")
	s = strings.TrimSuffix(s, "!")
	return s
}

func kindName(v cue.Value) string {
	k := v.IncompleteKind()
	s := strings.ToLower(k.String())
	s = strings.ReplaceAll(s, " ", "")
	if s == "" || s == "_" {
		return "value"
	}
	return s
}

func dirInRoot(dir, root string) bool {
	rel, err := filepath.Rel(root, dir)
	if err != nil {
		return false
	}
	if rel == "." {
		return true
	}
	return !strings.HasPrefix(rel, "..")
}

func registryEnv() []string {
	env := os.Environ()
	for _, e := range env {
		if strings.HasPrefix(e, "CUE_REGISTRY=") {
			return env
		}
	}
	return append(env, "CUE_REGISTRY=none")
}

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
	for _, root := range roots {
		abs, err := absModuleRoot(root)
		if err != nil {
			return nil, err
		}
		mf, err := parseModuleFile(abs)
		if err != nil {
			return nil, err
		}
		absRoots = append(absRoots, abs)
		known[mf.ModuleRootPath()] = abs
		files[abs] = mf
	}

	ctx := cuecontext.New()
	byImport := map[string]catalog.Package{}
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
	}

	out := &catalog.Catalog{
		APIVersion: catalog.APIVersion,
		Kind:       catalog.Kind,
		Packages:   make([]catalog.Package, 0, len(byImport)),
	}
	for _, pkg := range byImport {
		out.Packages = append(out.Packages, pkg)
	}
	sort.Slice(out.Packages, func(i, j int) bool {
		return out.Packages[i].ImportPath < out.Packages[j].ImportPath
	})
	return out, nil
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
		Imports:    packageImports(inst),
	}
	iter, err := val.Fields(cue.Definitions(true), cue.Hidden(true), cue.Optional(true), cue.Docs(true))
	if err != nil {
		return pkg, fmt.Errorf("%s: fields: %w", inst.ImportPath, err)
	}
	for iter.Next() {
		sel := iter.Selector()
		field := iter.Value()
		name := selectorName(sel)
		switch {
		case sel.Type().IsHidden() && name == "_cuedoc":
			pkg.Examples = examplesFromCuedoc(field)
		case sel.IsDefinition():
			pkg.Definitions = append(pkg.Definitions, definitionFrom(sel, field))
		}
	}
	sort.Slice(pkg.Definitions, func(i, j int) bool {
		return pkg.Definitions[i].Name < pkg.Definitions[j].Name
	})
	sort.Slice(pkg.Examples, func(i, j int) bool {
		return pkg.Examples[i].Name < pkg.Examples[j].Name
	})
	attachExamples(&pkg)
	return pkg, nil
}

func definitionFrom(sel cue.Selector, v cue.Value) catalog.Definition {
	def := catalog.Definition{
		Name: selectorName(sel),
		Doc:  commentText(v.Doc()),
		Kind: kindName(v),
		Cue:  cueSrc(v),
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
	if len(pkg.Examples) == 0 {
		return
	}
	byName := make(map[string]int, len(pkg.Definitions))
	for i, def := range pkg.Definitions {
		byName[def.Name] = i
	}
	for i := range pkg.Examples {
		def := exampleDefName(pkg.Examples[i].Cue)
		pkg.Examples[i].Def = def
		j, ok := byName[def]
		if !ok {
			continue
		}
		pkg.Definitions[j].Examples = append(pkg.Definitions[j].Examples, pkg.Examples[i])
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
	for _, f := range inst.Files {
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
	}
	return strings.Join(parts, "\n\n")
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

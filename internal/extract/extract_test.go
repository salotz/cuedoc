package extract_test

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/salotz/cuedoc/internal/catalog"
	"github.com/salotz/cuedoc/internal/extract"
)

func TestModulesBasic(t *testing.T) {
	cat, err := extract.Modules([]string{"testdata/basic"})
	if err != nil {
		t.Fatal(err)
	}
	if cat.APIVersion != "cuedoc/v1alpha1" {
		t.Fatalf("apiVersion: %s", cat.APIVersion)
	}
	if cat.Kind != "Catalog" {
		t.Fatalf("kind: %s", cat.Kind)
	}
	if len(cat.Packages) != 1 {
		t.Fatalf("packages: got %d want 1", len(cat.Packages))
	}
	pkg := cat.Packages[0]
	if pkg.ImportPath != "example.com/basic" {
		t.Fatalf("importPath: %s", pkg.ImportPath)
	}
	if pkg.Name != "basic" {
		t.Fatalf("name: %s", pkg.Name)
	}
	if pkg.Module != "example.com/basic" {
		t.Fatalf("module: %s", pkg.Module)
	}
	if pkg.Doc == "" {
		t.Fatal("expected package doc")
	}
	if !strings.Contains(pkg.Doc, "extractor tests") {
		t.Fatalf("package doc: %q", pkg.Doc)
	}
	pointFile := findFile(t, pkg.Files, "point.cue")
	if pointFile.Doc == "" {
		t.Fatal("expected point.cue file doc")
	}
	if !strings.Contains(pointFile.Source, "#Point") {
		t.Fatalf("point.cue source missing #Point:\n%s", pointFile.Source)
	}
	point := findDef(t, pkg.Definitions, "#Point")
	if point.Kind != "struct" {
		t.Fatalf("#Point kind: %s", point.Kind)
	}
	if point.Line < 1 {
		t.Fatal("expected #Point line")
	}
	srcLines := strings.Split(strings.ReplaceAll(pointFile.Source, "\r\n", "\n"), "\n")
	if point.Line > len(srcLines) {
		t.Fatalf("#Point line %d past end of source (%d lines)", point.Line, len(srcLines))
	}
	if !strings.Contains(srcLines[point.Line-1], "#Point") {
		t.Fatalf("#Point line %d: %q", point.Line, srcLines[point.Line-1])
	}
	if len(point.Fields) < 2 {
		t.Fatalf("#Point fields: %#v", point.Fields)
	}
	name := findDef(t, pkg.Definitions, "#Name")
	if name.Kind != "string" {
		t.Fatalf("#Name kind: %s", name.Kind)
	}
	if len(pointFile.Examples) < 2 {
		t.Fatalf("point.cue examples: %#v", pointFile.Examples)
	}
	if len(point.Examples) < 1 {
		t.Fatalf("#Point examples: %#v", point.Examples)
	}
	if point.Examples[0].Def != "#Point" {
		t.Fatalf("#Point example def: %#v", point.Examples[0])
	}
	origin := findExample(t, point.Examples, "origin")
	if !strings.Contains(origin.Doc, "coordinate") {
		t.Fatalf("#Point origin doc: %q", origin.Doc)
	}
}

func TestModulesExamples(t *testing.T) {
	cat, err := extract.Modules([]string{
		filepath.Join("..", "..", "schema"),
		filepath.Join("..", "..", "examples", "isbn"),
		filepath.Join("..", "..", "examples", "library"),
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(cat.Packages) != 4 {
		t.Fatalf("packages: got %d want 4", len(cat.Packages))
	}
	schema := findPkg(t, cat.Packages, "salotz.info/cuedoc")
	if hasImport(schema.Imports, "example.com/isbn") {
		t.Fatalf("cuedoc must not import example schemas: %#v", schema.Imports)
	}
	schemaFile := findFile(t, schema.Files, "cuedoc.cue")
	if !strings.Contains(schemaFile.Source, "#Cuedoc") {
		t.Fatalf("cuedoc.cue source missing #Cuedoc:\n%s", schemaFile.Source)
	}
	cuedoc := findDef(t, schema.Definitions, "#Cuedoc")
	if strings.Contains(cuedoc.Cue, "Named fixtures") || strings.Contains(cuedoc.Cue, "//") {
		t.Fatalf("#Cuedoc cue should not include comments:\n%s", cuedoc.Cue)
	}
	typical := findExample(t, cuedoc.Examples, "typical")
	for _, want := range []string{"#Cuedoc", "files"} {
		if !strings.Contains(typical.Cue, want) {
			t.Fatalf("#Cuedoc example cue missing %q:\n%s", want, typical.Cue)
		}
	}
	isbn := findPkg(t, cat.Packages, "example.com/isbn")
	if !hasImport(isbn.Imports, "salotz.info/cuedoc") {
		t.Fatalf("isbn imports: %#v", isbn.Imports)
	}
	if !strings.Contains(isbn.Doc, "ISBN") {
		t.Fatalf("isbn package doc: %q", isbn.Doc)
	}
	_ = findFile(t, isbn.Files, "isbn.cue")
	union := findDef(t, isbn.Definitions, "#ISBN")
	if union.Cue != "#ISBN10 | #ISBN13" {
		t.Fatalf("#ISBN cue: %q", union.Cue)
	}
	ten := findDef(t, isbn.Definitions, "#ISBN10")
	if ten.Cue != `=~"^([0-9]){9}[0-9Xx]$"` {
		t.Fatalf("#ISBN10 cue: %q", ten.Cue)
	}
	if len(ten.Examples) < 1 || !strings.Contains(ten.Examples[0].Cue, "#ISBN10") {
		t.Fatalf("#ISBN10 examples: %#v", ten.Examples)
	}
	thirteen := findDef(t, isbn.Definitions, "#ISBN13")
	if thirteen.Cue != `=~"^97[89]([0-9]){10}$"` {
		t.Fatalf("#ISBN13 cue: %q", thirteen.Cue)
	}

	lib := findPkg(t, cat.Packages, "example.com/library")
	if !hasImport(lib.Imports, "example.com/isbn") {
		t.Fatalf("library imports: %#v", lib.Imports)
	}
	if !hasImport(lib.Imports, "salotz.info/cuedoc") {
		t.Fatalf("library imports: %#v", lib.Imports)
	}
	book := findDef(t, lib.Definitions, "#Book")
	for _, want := range []string{"[...#Author]", "isbnmod.#ISBN", "#Language", "publisher"} {
		if !strings.Contains(book.Cue, want) {
			t.Fatalf("#Book cue missing %q:\n%s", want, book.Cue)
		}
	}
	lang := findDef(t, lib.Definitions, "#Language")
	if lang.Cue != "or(#LanguageNames)" {
		t.Fatalf("#Language cue: %q", lang.Cue)
	}
	loan := findPkg(t, cat.Packages, "example.com/library/loan")
	if !hasImport(loan.Imports, "salotz.info/cuedoc") {
		t.Fatalf("loan imports: %#v", loan.Imports)
	}
}

func TestModulesOverlayDoesNotWriteLocalModule(t *testing.T) {
	core := "testdata/pair/core"
	app := "testdata/pair/app"
	localPath := filepath.Join(app, "cue.mod", "local-module.cue")
	if _, err := os.Stat(localPath); !os.IsNotExist(err) {
		t.Fatalf("precondition: %s should not exist: %v", localPath, err)
	}

	cat, err := extract.Modules([]string{core, app})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(localPath); !os.IsNotExist(err) {
		t.Fatalf("extractor wrote %s", localPath)
	}
	if len(cat.Packages) != 2 {
		t.Fatalf("packages: got %d want 2", len(cat.Packages))
	}
	appPkg := findPkg(t, cat.Packages, "example.com/app")
	if len(appPkg.Imports) != 1 || appPkg.Imports[0].Path != "example.com/core" {
		t.Fatalf("app imports: %#v", appPkg.Imports)
	}
	item := findDef(t, appPkg.Definitions, "#Item")
	if item.Kind != "struct" {
		t.Fatalf("#Item: %#v", item)
	}
	_ = findPkg(t, cat.Packages, "example.com/core")
	appMod := findMod(t, cat.Modules, "example.com/app")
	for _, f := range appMod.Files {
		if strings.Contains(f.Path, "local-module.cue") {
			t.Fatalf("overlay leaked into module files: %s", f.Path)
		}
	}
	_ = findModFile(t, appMod.Files, "app.cue")
	_ = findModFile(t, appMod.Files, "cue.mod/module.cue")
}

func hasModDep(deps []catalog.ModuleDep, path string) bool {
	for _, dep := range deps {
		if dep.Path == path || strings.HasPrefix(dep.Path, path+"@") {
			return true
		}
	}
	return false
}

func findMod(t *testing.T, mods []catalog.Module, path string) catalog.Module {
	t.Helper()
	for _, m := range mods {
		if m.Path == path {
			return m
		}
	}
	t.Fatalf("missing module %s", path)
	return catalog.Module{}
}

func hasImport(imports []catalog.Import, path string) bool {
	for _, imp := range imports {
		if imp.Path == path {
			return true
		}
	}
	return false
}

func findPkg(t *testing.T, pkgs []catalog.Package, path string) catalog.Package {
	t.Helper()
	for _, p := range pkgs {
		if p.ImportPath == path {
			return p
		}
	}
	t.Fatalf("missing package %s", path)
	return catalog.Package{}
}

func findModFile(t *testing.T, files []catalog.ModuleFile, path string) catalog.ModuleFile {
	t.Helper()
	for _, f := range files {
		if f.Path == path {
			return f
		}
	}
	t.Fatalf("missing module file %s in %#v", path, files)
	return catalog.ModuleFile{}
}

func findFile(t *testing.T, files []catalog.File, path string) catalog.File {
	t.Helper()
	for _, f := range files {
		if f.Path == path {
			return f
		}
	}
	t.Fatalf("missing file %s in %#v", path, files)
	return catalog.File{}
}

func findExample(t *testing.T, examples []catalog.Example, name string) catalog.Example {
	t.Helper()
	for _, ex := range examples {
		if ex.Name == name {
			return ex
		}
	}
	t.Fatalf("missing example %s in %#v", name, examples)
	return catalog.Example{}
}

func findDef(t *testing.T, defs []catalog.Definition, name string) catalog.Definition {
	t.Helper()
	for _, d := range defs {
		if d.Name == name {
			return d
		}
	}
	t.Fatalf("missing definition %s", name)
	return catalog.Definition{}
}

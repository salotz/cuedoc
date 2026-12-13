package extract_test

import (
	"os"
	"path/filepath"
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
	point := findDef(t, pkg.Definitions, "#Point")
	if point.Kind != "struct" {
		t.Fatalf("#Point kind: %s", point.Kind)
	}
	if len(point.Fields) < 2 {
		t.Fatalf("#Point fields: %#v", point.Fields)
	}
	name := findDef(t, pkg.Definitions, "#Name")
	if name.Kind != "string" {
		t.Fatalf("#Name kind: %s", name.Kind)
	}
	if len(pkg.Examples) < 2 {
		t.Fatalf("examples: %#v", pkg.Examples)
	}
}

func TestModulesExamples(t *testing.T) {
	cat, err := extract.Modules([]string{
		filepath.Join("..", "..", "examples", "isbn"),
		filepath.Join("..", "..", "examples", "library"),
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(cat.Packages) != 3 {
		t.Fatalf("packages: got %d want 3", len(cat.Packages))
	}
	lib := findPkg(t, cat.Packages, "example.com/library")
	if len(lib.Imports) != 1 || lib.Imports[0].Path != "example.com/isbn" {
		t.Fatalf("library imports: %#v", lib.Imports)
	}
	_ = findDef(t, lib.Definitions, "#Book")
	_ = findPkg(t, cat.Packages, "example.com/library/loan")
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

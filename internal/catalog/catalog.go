// Package catalog is the cuedoc JSON documentation IR.
package catalog

const (
	APIVersion = "cuedoc/v1alpha1"
	Kind       = "Catalog"
)

// Catalog is the extractor output. One document per extract run.
type Catalog struct {
	APIVersion string    `json:"apiVersion"`
	Kind       string    `json:"kind"`
	Modules    []Module  `json:"modules,omitempty"`
	Packages   []Package `json:"packages"`
}

// Module is one CUE module (cue.mod/module.cue).
type Module struct {
	Path            string       `json:"path"`
	Description     string       `json:"description,omitempty"`
	LanguageVersion string       `json:"languageVersion,omitempty"`
	SourceKind      string       `json:"sourceKind,omitempty"`
	Deps            []ModuleDep  `json:"deps,omitempty"`
	Files           []ModuleFile `json:"files,omitempty"`
}

// ModuleFile is one path in a downloadable module tree
// (cue.mod/module.cue plus authored .cue sources).
type ModuleFile struct {
	Path   string `json:"path"`
	Source string `json:"source"`
}

// ModuleDep is one deps entry from module.cue.
type ModuleDep struct {
	Path    string `json:"path"`
	Version string `json:"version,omitempty"`
}

// Package is one CUE package (the import unit).
type Package struct {
	ImportPath  string       `json:"importPath"`
	Module      string       `json:"module"`
	Name        string       `json:"name"`
	Dir         string       `json:"dir,omitempty"`
	Doc         string       `json:"doc,omitempty"`
	Files       []File       `json:"files,omitempty"`
	Imports     []Import     `json:"imports,omitempty"`
	Definitions []Definition `json:"definitions,omitempty"`
	Examples    []Example    `json:"examples,omitempty"`
}

// File is one .cue source in the package, excluding _cuedoc.cue.
type File struct {
	Path     string    `json:"path"`
	Doc      string    `json:"doc,omitempty"`
	Source   string    `json:"source,omitempty"`
	Examples []Example `json:"examples,omitempty"`
}

// Import is a package-level CUE import.
type Import struct {
	Path  string `json:"path"`
	Alias string `json:"alias,omitempty"`
}

// Definition is a package-level `#Name` schema.
type Definition struct {
	Name     string    `json:"name"`
	Doc      string    `json:"doc,omitempty"`
	Kind     string    `json:"kind"`
	Cue      string    `json:"cue"`
	File     string    `json:"file,omitempty"`
	Line     int       `json:"line,omitempty"`
	Fields   []Field   `json:"fields,omitempty"`
	Examples []Example `json:"examples,omitempty"`
}

// Field is a struct member of a definition.
type Field struct {
	Name       string `json:"name"`
	Optional   bool   `json:"optional,omitempty"`
	Definition bool   `json:"definition,omitempty"`
	Doc        string `json:"doc,omitempty"`
	Kind       string `json:"kind,omitempty"`
	Cue        string `json:"cue,omitempty"`
}

// Example is one named fixture under `_cuedoc.examples` or
// `_cuedoc.files.<file>.examples`.
type Example struct {
	Name string `json:"name"`
	Doc  string `json:"doc,omitempty"`
	Cue  string `json:"cue"`
	Def  string `json:"def,omitempty"`
}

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
	Packages   []Package `json:"packages"`
}

// Package is one CUE package (the import unit).
type Package struct {
	ImportPath  string       `json:"importPath"`
	Module      string       `json:"module"`
	Name        string       `json:"name"`
	Dir         string       `json:"dir,omitempty"`
	Doc         string       `json:"doc,omitempty"`
	Imports     []Import     `json:"imports,omitempty"`
	Definitions []Definition `json:"definitions,omitempty"`
	Examples    []Example    `json:"examples,omitempty"`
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

// Example is one named fixture under `_cuedoc.examples`.
type Example struct {
	Name string `json:"name"`
	Doc  string `json:"doc,omitempty"`
	Cue  string `json:"cue"`
	Def  string `json:"def,omitempty"`
}

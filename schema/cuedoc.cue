// Authoring schema for cuedoc.
//
// Docstrings are `//` comments on `cuedoc.cue` (package), other
// files (file), a definition, or a field.
//
// Schema files keep examples next to the types. `cuedoc.cue`
// constrains `_cuedoc` and holds fixtures that span files.
// CUE does not load `_*.cue`, so the meta file cannot be `_cuedoc.cue`.
//
//	import "salotz.info/cuedoc"
//
//	_cuedoc: cuedoc.#Cuedoc & {
//		examples: {
//			empty: #Cuedoc & {}
//		}
//	}
package cuedoc

// Per-file documentation fragment. Unify under `_cuedoc.files`.
// Keys are file stems (`isbn10` for `isbn10.cue`).
#FileDoc: {
	// Named fixtures for schemas in this file. Each value should be
	// `#Def & concrete` so a bad example fails package load.
	examples?: {
		[string]: _
	}
}

// Hidden package-level documentation struct. The field must be named
// `_cuedoc`. Constrain it with `#Cuedoc` in `cuedoc.cue`; schema files
// unify `files.<stem>` fragments into the same field.
#Cuedoc: {
	// Package-level fixtures (cross-file).
	examples?: {
		[string]: _
	}

	// Per-file contributions.
	files?: {
		[string]: #FileDoc
	}
}

_cuedoc: #Cuedoc & {
	examples: {
		// Typical `_cuedoc` binding: package-level and per-file fixtures.
		typical: #Cuedoc & {
			examples: {
				empty: #Cuedoc & {}
			}
			files: {
				cuedoc: {
					examples: {
						empty: #Cuedoc & {}
					}
				}
			}
		}
	}
	files: {
		cuedoc: {
			examples: {
				empty: #Cuedoc & {}
			}
		}
	}
}

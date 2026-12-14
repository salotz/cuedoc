// Authoring schema for cuedoc.
//
// Docstrings are `//` comments on the package, definition, or field.
// They are not part of this struct.
//
// Bind examples at the package root:
//
//	import "salotz.info/cuedoc"
//	import isbn "example.com/isbn"
//
//	_cuedoc: cuedoc.#Cuedoc & {
//		examples: {
//			ten: isbn.#ISBN10 & "0306406152"
//		}
//	}
package cuedoc

import isbn "example.com/isbn"

// Hidden package-level documentation struct. The field must be named
// `_cuedoc`.
#Cuedoc: {
	// Named fixtures. Each value should be `#Def & concrete` so a bad
	// example fails package load.
	examples?: {
		[string]: _
	}
}

_cuedoc: #Cuedoc & {
	examples: {
		// Typical `_cuedoc` binding: named `#Def & concrete` fixtures.
		typical: #Cuedoc & {
			examples: {
				ten:      isbn.#ISBN10 & "0306406152"
				thirteen: isbn.#ISBN13 & "9780306406157"
				either:   isbn.#ISBN & "9780140449136"
			}
		}
	}
}

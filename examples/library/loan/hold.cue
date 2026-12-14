// Holds placed on titles.
package loan

import (
	isbnmod "example.com/isbn"
	lib "example.com/library"
)

// A hold placed on a title.
//
// `isbn` is `isbnmod.#ISBN`. Optional `book` is `lib.#Book`.
#Hold: {
	patron: #Patron.id
	isbn:   isbnmod.#ISBN
	since:  string
	until?: string
	book?:  lib.#Book
}

_cuedoc: files: hold: examples: {
	waiting: #Hold & {
		patron: "ada-lovelace"
		isbn:   "9780140449136"
		since:  "2026-01-10"
		until:  "2026-01-24"
	}
}

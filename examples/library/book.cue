// Catalogued editions.
package library

import isbnmod "example.com/isbn"

// A catalogued edition.
//
// Writers are `#Author`. `isbn` is `isbnmod.#ISBN`.
#Book: {
	title:     string
	subtitle?: string
	// Writers of this edition. Each element is `#Author`.
	authors: [...#Author]
	// Identifier; `isbnmod.#ISBN`.
	isbn:       isbnmod.#ISBN
	language:   #Language
	pages:      int & >0
	year?:      int & >=1400
	publisher?: string
}

_cuedoc: files: book: examples: {
	// Rieu translation (Penguin Classics).
	odyssey: #Book & {
		title:    "The Odyssey"
		authors: [{name: "Homer"}]
		isbn:     "9780140449136"
		language: "en"
		pages:    541
	}
}

// Catalog records for a small lending library.
//
// A `#Book` has `#Author` names and an `isbnmod.#ISBN`.
package library

import "salotz.info/cuedoc"

_cuedoc: cuedoc.#Cuedoc & {
	examples: {
		// Ace paperback of Herbert’s novel. `isbn` is `isbnmod.#ISBN`.
		dune: #Book & {
			title:     "Dune"
			authors: [{name: "Frank Herbert", sortName: "Herbert, Frank", born: 1920}]
			isbn:      "9780441172719"
			language:  "en"
			pages:     896
			year:      1965
			publisher: "Ace"
		}
	}
}

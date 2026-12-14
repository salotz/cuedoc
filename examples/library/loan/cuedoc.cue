// Circulation: patrons, loans, and holds.
package loan

import (
	"salotz.info/cuedoc"
	lib "example.com/library"
)

_cuedoc: cuedoc.#Cuedoc & {
	examples: {
		duneHold: #Hold & {
			patron: "ada-lovelace"
			isbn:   "9780441172719"
			since:  "2026-01-02"
			book: lib.#Book & {
				title:     "Dune"
				authors: [{name: "Frank Herbert", born: 1920}]
				isbn:      "9780441172719"
				language:  "en"
				pages:     896
				publisher: "Ace"
			}
		}
	}
}

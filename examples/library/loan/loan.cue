// Open and returned loans.
package loan

import isbnmod "example.com/isbn"

// An open or returned loan of one `isbnmod.#ISBN`.
#Loan: {
	patron: #Patron.id
	isbn:   isbnmod.#ISBN
	out:    string
	due:    string
	back?:  string
}

_cuedoc: files: loan: examples: {
	open: #Loan & {
		patron: "ada-lovelace"
		isbn:   "9780441172719"
		out:    "2026-01-03"
		due:    "2026-01-24"
	}
}

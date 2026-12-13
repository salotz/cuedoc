// Circulation: patrons and loans.
package loan

import (
	isbnmod "example.com/isbn"
	lib "example.com/library"
)

// A library card holder.
#Patron: {
	id:    string & =~"^[a-z0-9-]+$"
	name:  string
	email: string
}

// An open or returned loan of one ISBN.
#Loan: {
	patron: #Patron.id
	isbn:   isbnmod.#ISBN
	out:    string
	due:    string
	back?:  string
}

// A hold placed on a title.
#Hold: {
	patron: #Patron.id
	isbn:   isbnmod.#ISBN
	since:  string
	book?:  lib.#Book
}

_examples: {
	open: #Loan & {
		patron: "ada-lovelace"
		isbn:   "9780441172719"
		out:    "2026-01-03"
		due:    "2026-01-24"
	}
}

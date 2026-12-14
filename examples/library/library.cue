// Catalog records for a small lending library.
package library

import (
	"salotz.info/cuedoc"
	isbnmod "example.com/isbn"
)

#LanguageNames: [
	"en",
	"de",
	"fr",
	"es",
	"ja",
]

// BCP 47 language tags used in this example.
#Language: or(#LanguageNames)

// A person who wrote a book in the catalog.
#Author: {
	// Display name.
	name: string

	// Optional birth year.
	born?: int & >=1000 & <=2100
}

// A catalogued edition.
#Book: {
	title:     string
	subtitle?: string
	authors: [...#Author]
	isbn:      isbnmod.#ISBN
	language:  #Language
	pages:     int & >0
	year?:     int & >=1400
}

_cuedoc: cuedoc.#Cuedoc & {
	examples: {
		dune: #Book & {
			title:    "Dune"
			authors: [{name: "Frank Herbert", born: 1920}]
			isbn:     "9780441172719"
			language: "en"
			pages:    896
			year:     1965
		}
		odyssey: #Book & {
			title:    "The Odyssey"
			authors: [{name: "Homer"}]
			isbn:     "9780140449136"
			language: "en"
			pages:    541
		}
	}
}

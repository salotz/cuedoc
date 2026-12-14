// People who wrote books in the catalog.
package library

// A person who wrote a book in the catalog.
#Author: {
	// Display name.
	name: string

	// Name used for sorting (last, first).
	sortName?: string

	// Optional birth year.
	born?: int & >=1000 & <=2100
}

_cuedoc: files: author: examples: {
	herbert: #Author & {
		name:     "Frank Herbert"
		sortName: "Herbert, Frank"
		born:     1920
	}
}

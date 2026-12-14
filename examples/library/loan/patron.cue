// Library card holders.
package loan

// A library card holder.
#Patron: {
	id:      string & =~"^[a-z0-9-]+$"
	name:    string
	email:   string
	joined?: string
}

_cuedoc: files: patron: examples: {
	ada: #Patron & {
		id:     "ada-lovelace"
		name:   "Ada Lovelace"
		email:  "ada@example.com"
		joined: "2024-03-01"
	}
}

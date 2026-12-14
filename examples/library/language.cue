// Language tags used on catalogued editions.
package library

#LanguageNames: [
	"en",
	"de",
	"fr",
	"es",
	"ja",
]

// BCP 47 language tags used in this example.
#Language: or(#LanguageNames)

_cuedoc: files: language: examples: {
	english: #Language & "en"
}

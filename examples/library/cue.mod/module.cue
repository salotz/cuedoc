module: "example.com/library"
language: {
	version: "v0.17.0"
}
description: """
	Lending-library catalog: books, authors, and circulation (`loan`).
	"""

deps: {
	"example.com/isbn@v0": {
		v: "v0.0.1"
	}
	"salotz.info/cuedoc@v0": {
		v: "v0.0.1"
	}
}

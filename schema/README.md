# salotz.info/cuedoc

CUE authoring schema for cuedoc. Import path `salotz.info/cuedoc`.

```cue
import "salotz.info/cuedoc"
import isbn "example.com/isbn"

_cuedoc: cuedoc.#Cuedoc & {
	examples: {
		ten: isbn.#ISBN10 & "0306406152"
	}
}
```

Docstrings stay `//` comments. This module describes `_cuedoc`. Its
own fixtures import `example.com/isbn` so examples can be
`#Def & concrete`.

User-facing authoring notes: [docs/reference/authoring.md](../docs/reference/authoring.md).

# salotz.info/cuedoc

CUE authoring schema for cuedoc. Import path `salotz.info/cuedoc`.

This module does **not** import example schemas. Example packages
import it.

Module overview is `description` in `cue.mod/module.cue`.

Constrain `_cuedoc` in `cuedoc.cue`. Schema files unify
`files.<stem>.examples` into the same field:

```cue
import "salotz.info/cuedoc"

_cuedoc: cuedoc.#Cuedoc & {
	examples: {
		either: #ISBN & "9780140449136"
	}
}
```

```cue
_cuedoc: files: isbn10: examples: {
	ten: #ISBN10 & "0306406152"
}
```

Package overview is the `//` comment on `cuedoc.cue`. Other files’
package comments are file docs.

User-facing authoring notes: [authoring](../website/src/content/docs/docs/design/authoring.mdoc).

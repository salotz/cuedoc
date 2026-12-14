# Authoring CUE for cuedoc

cuedoc does not add a second IDL. Write normal CUE.

## Docstrings

`//` comments on the package, a definition, or a field. The extractor
uses CUE’s documentation comments (`Value.Doc()`), not a regex over
source.

Indented lines in a comment are treated as CUE code blocks on the
site (godoc convention).

## Examples

Package-level hidden field `_cuedoc`, typed as `cuedoc.#Cuedoc`.

```cue
package isbn

import "salotz.info/cuedoc"

// Ten-digit ISBN. The last character may be X.
#ISBN10: string & =~"^[0-9]{9}[0-9Xx]$"

_cuedoc: cuedoc.#Cuedoc & {
	examples: {
		ten: #ISBN10 & "0306406152"
	}
}
```

Each example should be `#Def & concrete` so a bad fixture fails
package load. The extractor attaches the example to that definition.

`#Cuedoc` lives in this repo at [`schema/`](../../schema/) (module
`salotz.info/cuedoc`). There is no CUE module registry for it yet.
Point your module at a checkout (replace) **or** pass that `schema/`
directory as an extra extract root so cuedoc’s overlay can see it.

The extractor reads `_cuedoc.examples` only. It does not read a
house `_examples` field.

## What is extracted

- `#` definitions (not regular data fields at package root)
- Struct fields, including optional
- Imports
- Package comments

Hidden helpers (`_digit`, …) are not catalogued as definitions.
On leaf constraints, written `#Name` references stay in the dump;
hidden interpolations used only as regex guts may be expanded.

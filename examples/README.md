# Example schemas

Dogfood CUE modules for the extractor and the project site.
`library` imports `salotz.info/cuedoc` and binds `_cuedoc`.
`isbn` is the types module those fixtures use (and that
`salotz.info/cuedoc` imports for its own examples).

| Module | Packages |
|--------|----------|
| `example.com/isbn` | ISBN-10 / ISBN-13 |
| `example.com/library` | catalog `#Book`, `#Author`; `loan` for circulation |

The site does not copy these sources. `cuedoc` writes JSON under
`website/.generated/`.

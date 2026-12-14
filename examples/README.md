# Example schemas

Dogfood CUE modules for the extractor and the project site.

Each package has `cuedoc.cue` for the package overview and
cross-file fixtures (CUE ignores `_*.cue`). Schema files keep
`_cuedoc.files.<stem>.examples` next to the types.

Each package imports `salotz.info/cuedoc` in `cuedoc.cue`. The
schema module does not import these examples.

Module overview is `description` in each `cue.mod/module.cue`.

| Module | Packages |
|--------|----------|
| `example.com/isbn` | ISBN-10 / ISBN-13 |
| `example.com/library` | catalog `#Book`, `#Author`; `loan` for circulation |

The site does not copy these sources. `cuedoc` writes JSON under
`website/.generated/`.

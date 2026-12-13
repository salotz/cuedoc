# Example schemas

Dogfood CUE modules for the extractor and the example site.

| Module | Packages |
|--------|----------|
| `example.com/isbn` | ISBN-10 / ISBN-13 |
| `example.com/library` | catalog `#Book`, `#Author`; `loan` for circulation |

The site does not copy these sources. `cuedoc` writes JSON under
`website/.generated/`.

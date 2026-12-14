# cuedoc-astro

Astro layout, catalog views, and default theme for a cuedoc JSON
catalog. Depends on [`cuedoc`](../js/).

A host site supplies routes and catalog JSON. Restyle by overriding
CSS variables in [`src/styles/theme.css`](./src/styles/theme.css)
(`--cuedoc-accent`, `--cuedoc-bg`, …).

CUE snippets use Astro’s `<Code />` (Shiki). CUE is a bundled Shiki
language; no extra highlighter package. Names of catalog definitions
(`#ISBN10`, `isbnmod.#ISBN`) link to that definition’s page.

Examples come from `_cuedoc.examples` and render on the matching
definition card.

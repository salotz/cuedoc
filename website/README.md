# Project site

Astro documentation site for cuedoc: landing page plus two catalogs.

Port **61030**. Pitchfork namespace `personal.cuedoc.main`.

See [contributing/development.md](./contributing/development.md).

| Path | What |
|------|------|
| `/` | Project landing |
| `/guide/` | User guide (Markdown from [`../docs/`](../docs/), not copied into `src/`) |
| `/schema/` | Authoring schema (`salotz.info/cuedoc`), maroon theme |
| `/examples/` | Dogfood packages (`example.com/…`), slate theme |

GitHub Pages (after CI):
[https://salotz.github.io/cuedoc/](https://salotz.github.io/cuedoc/).
Local preview does not use the `/cuedoc/` prefix.

Catalog JSON is generated from [`../schema/`](../schema/) and
[`../examples/`](../examples/) by the parent extractor. Schema sources
are not copied into `src/`.

UI comes from `cuedoc-astro`. Docs themes: [`src/theme.css`](src/theme.css).
Landing: [`src/styles/landing.css`](src/styles/landing.css).

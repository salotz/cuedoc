# Project site

Starlight documentation site for cuedoc: splash landing, docs,
and two catalogs.

Port **61030**. Pitchfork namespace `personal.cuedoc.main`.

See [contributing/development.md](./contributing/development.md).

| Path | What |
|------|------|
| `/` | Splash landing |
| `/docs/` | Docs ([`src/content/docs/docs/`](src/content/docs/docs/)) |
| `/schema/module/salotz.info/cuedoc/` | Authoring schema module |
| `/examples/module/example.com/…/` | Dogfood modules (`isbn`, `library`) |

GitHub Pages (after CI):
[https://salotz.github.io/cuedoc/](https://salotz.github.io/cuedoc/).
Local preview does not use the `/cuedoc/` prefix.

Catalog JSON is generated from [`../schema/`](../schema/) and
[`../examples/`](../examples/) by the parent extractor. Schema sources
are not copied into `src/`.

UI: Starlight chrome. Catalog bodies still use `cuedoc-astro` views.

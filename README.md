# cuedoc

Documentation generator for CUE schema modules.

CUE stays the authoring language (`#Type` definitions, `//` comments,
`_cuedoc.examples`). cuedoc loads those packages and emits a JSON
catalog. A site renders that catalog; this repo’s [`website/`](website/)
is the first one.

**Users:** [docs](website/src/content/docs/docs/) (install, tutorial, CLI, authoring, Astro host).
Releases: [CHANGELOG.md](CHANGELOG.md). Product versions are Growth
Versioning `B.R.G` ([ADR 0004](design/decisions/0004-growth-versioning.md)).

There is no npm registry package. The CLI is a binary (mise packslip
after the first tagged release). JavaScript libraries are installed
from this git repo
([install](website/src/content/docs/docs/getting-started/install.mdoc)).

## Layout

- [`.appinfo/`](.appinfo/): RFC 030 usage context for the Go CLI
- [`cmd/cuedoc`](cmd/cuedoc): Go CLI (extractor)
- [`schema/`](schema/): CUE module `salotz.info/cuedoc` (`#Cuedoc`)
- [`packages/js`](packages/js): JS `cuedoc` (catalog types)
- [`packages/astro`](packages/astro): JS `cuedoc-astro` (Astro UI)
- [`website/`](website/): project Starlight site (port **61030**)
- [`examples/`](examples/): dogfood CUE modules
- [`website/src/content/docs/docs/`](website/src/content/docs/docs/): docs
- [`design/`](design/): goals and architecture

## Tooling (this checkout)

```sh
sh .bootstrap/host-tool-check
mise install && mise run preload
mise run test
mise run extract
mise run build          # → .local/bin/cuedoc
```

Site: from [`website/`](website/), `mise run build` or `mise run dev`.
Expect [http://127.0.0.1:61030/](http://127.0.0.1:61030/).
Do not start the Pitchfork daemon unless asked.

```sh
go run ./cmd/cuedoc -o catalog.json ./schema ./examples/isbn ./examples/library
```

# cuedoc

Documentation generator for CUE schema modules.

CUE stays the authoring language (`#Type` definitions, `//` comments,
`_cuedoc.examples`). cuedoc loads those packages and emits a JSON
catalog. A site renders that catalog; this repo’s [`website/`](website/)
is the first one.

**Users:** [docs/](docs/) (install, tutorial, CLI, authoring, Astro host).

There is no npm registry package. The CLI is a binary. JavaScript
libraries are installed from this git repo
([install](docs/how-to/install.md)).

## Layout

- [`cmd/cuedoc`](cmd/cuedoc): Go CLI (extractor)
- [`schema/`](schema/): CUE module `salotz.info/cuedoc` (`#Cuedoc`)
- [`packages/js`](packages/js): JS `cuedoc` (catalog types)
- [`packages/astro`](packages/astro): JS `cuedoc-astro` (Astro UI)
- [`website/`](website/): project site (port **61030**)
- [`examples/`](examples/): dogfood CUE modules
- [`docs/`](docs/): user guide
- [`design/`](design/): goals and architecture

## Tooling (this checkout)

```sh
sh .bootstrap/host-tool-check
mise install && mise run preload
mise run test
mise run extract
```

Site: from [`website/`](website/), `mise run build` or `mise run dev`.
Expect [http://127.0.0.1:61030/](http://127.0.0.1:61030/).
Do not start the Pitchfork daemon unless asked.

```sh
go run ./cmd/cuedoc -o catalog.json ./schema ./examples/isbn ./examples/library
```

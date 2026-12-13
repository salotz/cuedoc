# cuedoc

TypeDoc-style documentation generator for CUE schema modules.

Yerk: [`yerk://personal/cuedoc`](yerk://personal/cuedoc).

CUE stays the authoring language (`#Type` definitions, comments,
`_examples`). cuedoc loads those packages and emits a JSON catalog.
The example site in [`website/`](website/) is the first reading surface.

## Layout

- [`cmd/cuedoc`](cmd/cuedoc): Go CLI (extractor)
- [`internal/extract`](internal/extract): load CUE, walk definitions
- [`packages/js`](packages/js): npm `cuedoc` (catalog types)
- [`packages/astro`](packages/astro): npm `cuedoc-astro` (Astro UI + theme)
- [`website/`](website/): example Astro host (port **61030**)
- [`examples/`](examples/): dogfood CUE modules (`isbn`, `library`)
- [`design/`](design/): goals and architecture

## Tooling

```sh
sh .bootstrap/host-tool-check
mise install && mise run preload
mise run test
mise run extract
```

Example site: from [`website/`](website/), `mise run build` or
`mise run dev`. Expect [http://127.0.0.1:61030/](http://127.0.0.1:61030/).
Do not start the Pitchfork daemon unless asked.

```sh
go run ./cmd/cuedoc -o catalog.json ./examples/isbn ./examples/library
```

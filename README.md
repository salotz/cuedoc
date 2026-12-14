# cuedoc

Documentation generator for CUE schema modules.

## Tooling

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

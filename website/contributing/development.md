# Development (example site)

Run from **this directory** (`website/`), not the cuedoc repo root.

```sh
sh .bootstrap/host-tool-check
mise trust .
mise install
mise run preload
mise run build
```

Expect [http://127.0.0.1:61030/](http://127.0.0.1:61030/).
Pitchfork namespace: `personal.cuedoc.main`.
Agents do not start the daemon unless asked.

`npm run build` / `npm run dev` refresh
`.generated/catalog.json` via [`scripts/extract-catalog`](../scripts/extract-catalog).

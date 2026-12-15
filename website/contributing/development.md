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
Daemons: `mise run up` / `restart` / `down` / `status`.
Agents do not start or restart the daemon unless asked.

`npm run build` / `npm run dev` refresh
`.generated/catalog.json` via [`scripts/extract-catalog`](../scripts/extract-catalog).
User guide pages are authored under
[`src/content/docs/docs/`](../src/content/docs/docs/) (Markdoc).

Production is [https://cuedoc.salotz.info](https://cuedoc.salotz.info).
See [deploy.md](./deploy.md) for GitHub Pages and DNS.

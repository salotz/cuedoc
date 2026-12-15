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

User guide pages are versioned with
[`starlight-versions`](https://starlight-versions.vercel.app/).
Latest is `src/content/docs/docs/`.
Archived copies live under `src/content/docs/<slug>/` with sidebar
JSON in `src/content/versions/<slug>.json`.
To freeze a release, add `{ slug, label }` to `starlightVersions({ versions })`
in [`astro.config.mjs`](../astro.config.mjs) (use hyphens in the slug,
e.g. `0-1-0`), then run `npm run dev` or `npm run build` once so the
plugin copies the current docs.
After that copy, trim catalog / changelog / llms.txt links out of the
new `src/content/versions/<slug>.json` — those routes are not versioned.
Do not put dots in the slug (`0.0.0` is not a valid collection path).

Production is [https://cuedoc.salotz.info](https://cuedoc.salotz.info).
See [deploy.md](./deploy.md) for GitHub Pages and DNS.

# Example site (cuedoc)

Nested Astro site in this directory. Catalog JSON comes from the
parent Go extractor (`schema/` plus `examples/`). Do not copy schema
sources into `src/`.

Run tooling from **this directory**.

```sh
sh .bootstrap/host-tool-check
mise install && mise run preload
mise run build
```

Pitchfork: namespace `personal.cuedoc.main`, expect port **61030**.
Daemons: `mise run up` / `down` / `status`. Do not start the daemon
unless asked.

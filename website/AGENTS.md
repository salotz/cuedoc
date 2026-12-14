# Example site (cuedoc)

Nested Starlight (Astro) site in this directory. Catalog JSON comes
from the parent Go extractor (`schema/` plus `examples/`). Do not copy
schema sources into `src/`. User guide Markdoc is
`src/content/docs/docs/`.

Run tooling from **this directory**.

```sh
sh .bootstrap/host-tool-check
mise install && mise run preload
mise run build
```

Pitchfork: namespace `personal.cuedoc.main`, expect port **61030**.
Daemons: `mise run up` / `restart` / `down` / `status`. Do not start
or restart the daemon unless asked.

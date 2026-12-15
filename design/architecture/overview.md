# Architecture

cuedoc is a **docs generator** for CUE schema modules.

```text
CUE module roots
        │
        ▼
  cmd/cuedoc  (Go, cuelang.org/go)
        │  JSON  apiVersion: cuedoc/v1alpha1
        ▼
  packages/js      cuedoc         catalog types
  packages/astro   cuedoc-astro   Astro layout, views, theme
        │
        ▼
  schema/      salotz.info/cuedoc   #Cuedoc authoring schema
  website/     thin Astro host (landing, catalog JSON, color overrides)
```

The extractor is the factorable core. Sites do not parse CUE.

`cuedoc` has no UI. `cuedoc-astro` is the first reading surface kit.
A host restyles with `--cuedoc-*` CSS variables.

Local module dependencies that are also extract roots are bound with an
**in-memory** `cue.mod/local-module.cue` overlay. The extractor does not
write that file.

The site reads `website/.generated/catalog.json` from `schema/` plus
`examples/`. It does not copy schema sources into `src/`. Module pages
take host `sourceHref` (GitHub folder) and optional download links.
A catalog zip is available when the host sets `downloadZip`; extract
embeds `cue.mod/module.cue` and authored `.cue` files on
`modules[].files`.

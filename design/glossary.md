# Glossary

## catalog

JSON documentation IR emitted by the extractor (`apiVersion`
`cuedoc/v1alpha1`). Packages, `#` definitions, imports,
`_cuedoc.examples`.

## extractor

Go program (`cmd/cuedoc`) that loads CUE modules with the CUE API and
writes a catalog.

## example site

Astro app in `website/`. Project landing plus catalog. Thin host:
routes, catalog JSON, theme overrides. First reading surface.

## adapter

Two JavaScript packages (git, not the npm registry):

- `cuedoc`: catalog types and helpers (`packages/js`)
- `cuedoc-astro`: Astro UI kit (`packages/astro`)

Not RFC-specific chrome.

## authoring schema

CUE module `salotz.info/cuedoc` in [`schema/`](../schema/). Public
type `#Cuedoc`. Bind `_cuedoc: cuedoc.#Cuedoc & { examples: { … } }`.

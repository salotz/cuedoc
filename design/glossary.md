# Glossary

## catalog

JSON documentation IR emitted by the extractor (`apiVersion`
`cuedoc/v1alpha1`). Packages, `#` definitions, imports, `_examples`.

## extractor

Go program (`cmd/cuedoc`) that loads CUE modules with the CUE API and
writes a catalog.

## example site

Astro app in `website/`. Thin host: routes, catalog JSON, theme
overrides. First reading surface.

## adapter

Two npm packages:

- `cuedoc`: catalog types and helpers (`packages/js`)
- `cuedoc-astro`: Astro UI kit (`packages/astro`)

Not RFC-specific chrome.

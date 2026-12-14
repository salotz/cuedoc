# 1. JSON catalog as the documentation IR

## Status

Accepted

## Context

The extractor, the example site, and later consumers (RFC website) need a
shared representation of CUE packages. Embedding CUE evaluation in every
site is out of scope for MVP.

## Decision

The Go extractor emits a JSON document:

- `apiVersion`: `cuedoc/v1alpha1`
- `kind`: `Catalog`
- `packages[]`: import path, module, package name, docs, imports,
  `#` definitions (kind, CUE source, struct fields), and
  `_cuedoc.examples`

The npm package `cuedoc` is the TypeScript view of that document plus
Astro cards. Hosts (this `website/`, later others) load the JSON.

## Consequences

- Site builds depend on a catalog file, not on CUE at runtime.
- Catalog shape can change under `v1alpha1` until it is frozen.
- WASM evaluation in the browser stays a later optional page.

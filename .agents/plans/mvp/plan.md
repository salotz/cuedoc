# Plan: cuedoc MVP

## Goal

Ship a TypeDoc-style docs generator for CUE schemas as its own
project ([`yerk://personal/cuedoc`](yerk://personal/cuedoc)).
Dogfood on an example site here. The RFC catalog
([`yerk://personal/rfcs`](yerk://personal/rfcs)) is a later
consumer, not the first.

## Why this repo

An earlier slice started as `subprojects/cuedoc` inside the RFC
tree. Housing moved here so the product can grow (npm package,
example site, maybe playground) without coupling to RFC chrome.

## In this work

- Go extractor using `cuelang.org/go` (v0.17)
- JSON catalog `apiVersion: cuedoc/v1alpha1`
- npm package `packages/js` consumed by `website/`
- Example Astro site on port 61030
- In-memory CUE `local-module.cue` overlay (do not write gitignored
  replace files)

## Out of this plan

- Publishing GitHub / npm (remote intended, not created)
- Wiring `yerk://personal/rfcs` website
- JSON Schema export
- Replacing prose docs with CUE

## Maybe

- **Playground**: run cuedoc (or unify examples against schemas) in
  the browser via WASM. Needs an overlay-only extract API first.
  Not required for MVP pages.

## Approach

Extractor is the factorable core. The example site is a thin host.
Keep RFC-specific chrome out of this repo.

## Phases

0. Lock [decisions.md](./decisions.md). Boilerplate is already in
   the tree.
1. Extractor + tests (fixture modules, then a real CUE package).
2. Example site: list packages, definition cards, examples,
   import links.
3. Optional playground spike.
4. Stop. RFC adapter is a follow-on in the RFC repo.

## Exit criteria

- `mise run test` and `go run ./cmd/cuedoc` produce a catalog
- Example site `mise run build` in `website/` renders that catalog
- npm package is what the example site imports (not a one-off
  `website/src/lib`)

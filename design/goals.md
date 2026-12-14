# Goals

## Main goal

Turn CUE schema modules into browsable documentation, like TypeDoc
for TypeScript.

CUE is the design language. Do not invent a second IDL.
Comments are the docstring. `_cuedoc.examples` are the fixtures
(`salotz.info/cuedoc`).

## Name

- Binary / npm / repo: **cuedoc**
- FQ: `salotz.cuedoc`
- Intended remote: `git@github.com:salotz/cuedoc.git` (not created yet)

## Motivating use

Document RFC CUE modules (`rfcs/*/schemas`) and other `salotz.info/…`
schema packages without sending readers only to GitHub source.

First consumer in this repo is the **project site**, not the RFC
catalog. The RFC website becomes a later adapter.

## MVP

1. Go extractor: CUE packages → JSON catalog (`cuedoc/v1alpha1`).
2. Example Astro site that renders that catalog.
3. npm packages the example site uses: `cuedoc` (catalog) and
   `cuedoc-astro` (Astro UI). A later RFC adapter can depend on those.
4. CUE module `salotz.info/cuedoc` (`#Cuedoc`) for `_cuedoc`.

## Non-goals (this product)

- Replacing RFC (or other) prose with CUE
- JSON Schema / OpenAPI / Go codegen
- SAPM / CUE module registry
- A new HTTP framework (Astro stays the SSG host)

## Maybe later

- Browser / WASM playground: evaluate or unify example values against
  schemas in the docs site
- Standalone pages for third-party `external/` modules
- Publishing JavaScript packages to a public registry (not planned;
  install from git)

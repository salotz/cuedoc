# 2. Two npm packages

## Status

Accepted

## Context

The first adapter mixed catalog types with Astro cards under one
`cuedoc` package and a hard `astro` peer. Types are not Astro-specific.
Later hosts may not be Astro.

## Decision

- **`cuedoc`** (`packages/js`): catalog types and helpers only.
- **`cuedoc-astro`** (`packages/astro`): layout, catalog views, default
  theme. Peer on `cuedoc` and Astro.
- Install from **this git repository**, not the npm registry.

The example site is a thin host: routes, catalog JSON load, optional
`--cuedoc-*` token overrides. It is not a second copy of the UI.

## Consequences

- Importing `cuedoc` does not pull Astro.
- A second Astro site (RFC website) can depend on `cuedoc-astro` via git.
- A non-Astro host uses `cuedoc` only.
- No npm publish step. Hosts use `github:salotz/cuedoc#path:packages/…`
  or `file:` checkouts.

# Decisions inbox: cuedoc MVP

Plan-local Q&A only.
Durable outcome: this product repo.
Do **not** cite `Q*` in `cmd/`, `packages/`, `website/`, or `design/`.

Work-process: write under **Answer**.
Set Status to `locked` when implementation should treat it as final.

## Open queue

_(none)_

## Locked

| ID | Topic |
|----|-------|
| Q1 | Name `cuedoc` |
| Q2 | Own yerk project, not an RFC subproject |
| Q3 | Example site first; RFC catalog later |
| Q4 | Go extractor, JSON IR, npm adapter, Astro host |
| Q5 | Playground / WASM is maybe, not MVP |

## Changelog

- 2026-12-12: opened and locked Q1–Q5 from the housing move and
  playground aside.

---

## Q1: Name

Status: locked

### Prompt

`cuedoc` collides with a name CUE Labs might want.

### Answer

Keep `cuedoc`.

### Notes

Operator considered the collision and chose the name anyway.

---

## Q2: Housing

Status: locked

### Prompt

Nested `subprojects/cuedoc` in the RFC repo, or its own project?

### Answer

Own project: `yerk://personal/cuedoc`.
Do not keep the generator in the RFC tree.

---

## Q3: First consumer

Status: locked

### Prompt

RFC website or an example site in this repo?

### Answer

Example site here first.
RFC website is a later adapter in `yerk://personal/rfcs`.

---

## Q4: Stack

Status: locked

### Prompt

Languages and packages?

### Answer

- Extractor: Go, `cuelang.org/go`, CLI `cmd/cuedoc`
- Catalog: JSON `cuedoc/v1alpha1`
- Adapter: npm package `packages/js` (private)
- Host: Astro 7 in `website/`
- Go module path: `github.com/salotz/cuedoc` (matches intended remote)

---

## Q5: Playground

Status: locked

### Prompt

Run cuedoc in the browser (WASM) so docs can evaluate schemas?

### Answer

Maybe. Not MVP.
Needs an overlay-only extract API (no real filesystem).
The CUE playground already proves WASM evaluation is possible.
The example site and RFC catalog stay static JSON at build time
unless a later phase adds a playground page.

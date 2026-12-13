# Plan index: cuedoc MVP

Ephemeral plan for the first working cuedoc: Go extractor, npm
adapter, example site in this repo.

Durable outcome is this product, not this folder.

| File | Role |
|------|------|
| [plan.md](./plan.md) | Goals, phases, exit criteria |
| [decisions.md](./decisions.md) | Only Q&A inbox (`Q*`) |
| [checklist.md](./checklist.md) | Execution track |
| [process.md](./process.md) | Pointer to work-process |
| [../todo.md](../todo.md) | Owner index |

## Phase order

| # | Phase | Status |
|---|--------|--------|
| 0 | Plan + decisions | done |
| 1 | Extractor (CUE → JSON catalog) | done |
| 2 | Example Astro site + npm adapter | done |
| 3 | (maybe) WASM playground | skipped this pass |
| 4 | RFC website as a second consumer | later, other repo |

## Protocol

- Do not cite `Q*` in product trees (`cmd/`, `packages/`, `website/`, `design/`).
- Q&A only in [decisions.md](./decisions.md).
- No git stage/commit unless asked.
- Plans are ephemeral.

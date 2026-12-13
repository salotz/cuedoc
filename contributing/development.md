# Development

How to bootstrap **cuedoc** (`salotz.cuedoc`).

Normative patterns: agent-guidelines
`content/shared/project-management-and-tooling.md`
(local checkout often `~/tree/personal/devel/agent-guidelines`).

Yerk replica: `yerk://personal/cuedoc/main`.

## Layout

- `cmd/cuedoc/`: Go CLI
- `packages/js/`: npm `cuedoc` (catalog types)
- `packages/astro/`: npm `cuedoc-astro` (Astro UI)
- `website/`: example documentation site (own `mise.toml`, port 61030)
- `design/`, `contributing/`, `.agents/`

Git/project root is this replica leaf.

## Happy path

```sh
sh .bootstrap/host-tool-check
mise trust .
mise install
mise run preload
mise run test
```

Prefer `mise run …` / `mise exec -- …` over a pre-activated shell.

Caches stay under `.local/` (gitignored).

```sh
mise run extract   # website/.generated/catalog.json
mise run test
```

The example site is nested. Run its tasks from `website/`.
Do not start its Pitchfork daemon unless asked; verify with
`mise run build` there once the site exists.

## Host ports

Tranche `61030–61039` for [`personal/cuedoc`](yerk://personal/cuedoc).
Catalog: `~/.bimker/lib/configs/yerk/ports.toml`.
Pitchfork namespace: `personal.cuedoc.main`.

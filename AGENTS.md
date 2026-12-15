# Agent guidelines

This project follows the guidelines at https://github.com/salotz/agent-guidelines
(local checkout often `~/tree/personal/devel/agent-guidelines`).

Yerk: `yerk://personal/cuedoc` (this replica is `main`).

- Prefer task-specific tools over shell.
- Follow salotz RFC 22 (project layout), RFC 23/24 (host context), RFC 28 (PRJX).
- Do not start the example-site Pitchfork daemon unless asked.
- Do not stage or commit unless asked.

## This repository

FQ name `salotz.cuedoc`.
CLI / JS id: `cuedoc`.
One-liner: documentation generator for CUE schema modules.

Go extractor + JSON catalog.
JS from git: `cuedoc` (types) and `cuedoc-astro` (Astro UI).
No npm registry. Example site in `website/` before any other consumer.

### Pointers

- [README.md](./README.md): human hub
- [website/src/content/docs/docs/](website/src/content/docs/docs/): docs
- [design/goals.md](./design/goals.md)
- [contributing/development.md](./contributing/development.md)
- [`.agents/plans/`](.agents/plans/): current plan
- [`.appinfo/meta.toml`](.appinfo/meta.toml): RFC 030/031 CLI product info
- `cmd/cuedoc`: CLI
- `packages/js`: JS `cuedoc` (git)
- `packages/astro`: JS `cuedoc-astro` (git)
- `schema/`: CUE module `salotz.info/cuedoc`
- `website/`: project Starlight site (port 61030)

### Tooling entrypoints

```sh
sh .bootstrap/host-tool-check
mise install && mise run preload
mise run test
mise run version-show
```

Prefer `mise run` / `mise exec` so pins apply without shell activation.

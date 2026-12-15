# Contributing

Maintainer process for **cuedoc** (`salotz.cuedoc`).

## Documents

- [development.md](./development.md): bootstrap, version bump, CI, release cut
- [Docs](../website/src/content/docs/docs/): using the CLI and JS packages (not this tree)

## Control plane

- [AGENTS.md](../AGENTS.md): agent bootloader
- [design/](../design/): goals
- [`.agents/plans/`](../.agents/plans/): ephemeral plans

### Tooling entrypoints

```sh
sh .bootstrap/host-tool-check
mise install && mise run preload
mise run test
```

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

The project site is nested. Run its tasks from `website/`.
Do not start its Pitchfork daemon unless asked; verify with
`mise run build` there once the site exists.

## Host ports

Tranche `61030–61039` for [`personal/cuedoc`](yerk://personal/cuedoc).
Catalog: `~/.bimker/lib/configs/yerk/ports.toml`.
Pitchfork namespace: `personal.cuedoc.main`.

## CI, Pages, and release

Workflows live in [`.github/workflows/`](../.github/workflows/).
They need the GitHub repo `salotz/cuedoc` (not created yet).

| Workflow | When | What |
|----------|------|------|
| `ci.yml` | push/PR | `go test` / `go vet`, catalog `node --test`, `website` build with Pages `base` |
| `pages.yml` | push to `main` | Deploy `website/dist` to GitHub Pages |
| `release.yml` | tag `vB.R.G` | linux-x64 `cuedoc` archive, GitHub Release, packslip sign |

Live docs URL (project Pages, no custom domain):
[https://salotz.github.io/cuedoc/](https://salotz.github.io/cuedoc/).
Astro `base` is `/cuedoc/` only when `ASTRO_BASE` is set (CI). Local
preview stays at `/`.

Once, in the GitHub repo: **Settings → Pages → Source: GitHub Actions**.

Packslip signing stays in `release.yml` (OIDC identity is the workflow
path). After the first green tag:

```sh
mise use -g packslip:github.com/salotz/cuedoc
```

Do not move that job to another workflow file without a pin reset.

## npm packages (`cuedoc`, `cuedoc-astro`)

They stay `private` and unpublished. Other repos can depend on git
(npm git specs, like pip `git+…#subdirectory=`):

```json
{
  "dependencies": {
    "cuedoc": "github:salotz/cuedoc#path:packages/js"
  }
}
```

`cuedoc-astro` still has `"cuedoc": "file:../js"`, so it only
resolves inside this monorepo (or after both are on a registry).
A second Astro site in another clone can use `file:` paths or npm
workspaces until you publish.

Publishing to the npm registry is optional and later: drop
`private`, version the packages, and replace `file:` with a
semver range on `cuedoc`.

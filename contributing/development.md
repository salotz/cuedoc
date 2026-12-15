# Development

How to bootstrap **cuedoc** (`salotz.cuedoc`).

Normative patterns: agent-guidelines
`content/shared/project-management-and-tooling.md`
(local checkout often `~/tree/personal/devel/agent-guidelines`).

Yerk replica: `yerk://personal/cuedoc/main`.

## Layout

- `.appinfo/`: RFC 030 application info (`meta.toml`) for the Go CLI
- `.tasks/`: version stamp, bump, packslip pin scripts
- `cmd/cuedoc/`: Go CLI
- `packages/js/`: npm `cuedoc` (catalog types)
- `packages/astro/`: npm `cuedoc-astro` (Astro UI)
- `website/`: example Starlight site (own `mise.toml`, port 61030)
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
mise run check     # test + go vet
mise run build     # → .local/bin/cuedoc (stamped)
```

The project site is nested. Run its tasks from `website/`.
Do not start its Pitchfork daemon unless asked; verify with
`mise run build` there once the site exists.

## Product version (Growth Versioning)

Product versions use **Growth Versioning** `B.R.G`
([ADR 0004](../design/decisions/0004-growth-versioning.md), salotz RFC 002)—not
classic SemVer meanings. Release identity is a **git tag** `vB.R.G`; the
binary stamp is `B.R.G` without the `v`.

`mise run build` stamps via [`.tasks/build-cuedoc`](../.tasks/build-cuedoc) /
[`.tasks/go-ldflags`](../.tasks/go-ldflags):

| Situation | `Version` stamp |
| --- | --- |
| Untagged HEAD | `0.0.0-dev` |
| HEAD is exact tag `vB.R.G` | `B.R.G` |
| `CUEDOC_VERSION=B.R.G` in env | that value (release CI) |

**Bump in practice:**

```sh
mise run version-show
# dry-run next tag (no git writes):
mise run version-bump -- growth        # G+1  (aliases: g, patch)
mise run version-bump -- regression    # R+1  (aliases: r, minor)
mise run version-bump -- breakage      # B+1, G=0  (aliases: b, major)

# cut a release on a clean HEAD, then push the tag:
mise run version-bump -- growth --tag
git push origin v0.0.1                 # or: … --tag --push
```

Without `--tag`, the task only prints current → next. With `--tag` it
creates an **annotated** tag on `HEAD` (refuses a dirty tree unless
`--force`).

## Host ports

Tranche `61030–61039` for [`personal/cuedoc`](yerk://personal/cuedoc).
Catalog: `~/.bimker/lib/configs/yerk/ports.toml`.
Pitchfork namespace: `personal.cuedoc.main`.

## CI, Pages, and release

Workflows live in [`.github/workflows/`](../.github/workflows/).
GitHub repo: [`salotz/cuedoc`](https://github.com/salotz/cuedoc).

| Workflow | When | What |
|----------|------|------|
| `ci.yml` | push/PR | `go test` / `go vet`, stamped `cuedoc` build, catalog `node --test`, `website` build |
| `pages.yml` | push to `main` | Deploy `website/dist` to GitHub Pages |
| `release.yml` | tag `vB.R.G` | linux-x64 `cuedoc` archive, GitHub Release, packslip sign |

Live docs: [https://cuedoc.salotz.info](https://cuedoc.salotz.info).
CI sets `ASTRO_SITE` / `ASTRO_BASE=/` to match that host. Local preview
is the same root path. Operator steps (Pages source, custom domain, DNS):
[website/contributing/deploy.md](../website/contributing/deploy.md).

### Release cut (tag → assets → packslip)

1. Clean tree on the commit you want to ship; `mise run check`.
2. Move `[Unreleased]` notes in [CHANGELOG.md](../CHANGELOG.md) into a
   `## [B.R.G] - YYYY-MM-DD` section (RFC 002: Improvements / Breakages /
   Regressions).
3. `mise run version-bump -- growth --write` (or `regression` /
   `breakage`). Commit CHANGELOG + the two JS `package.json` files.
4. `mise run version-bump -- growth --tag`.
5. `git push origin main` (if needed) and `git push origin vB.R.G`.
6. Workflow **release**:
   - Builds `cuedoc-<ver>-linux-x64` (CGO off), packs
     `cuedoc-<ver>-linux-x64.tar.gz` (archive member `cuedoc`), writes
     `SHA256SUMS`.
   - Creates/updates the GitHub Release with those assets.
   - Runs [`jdx/packslip@v1`](https://packslip.dev/docs/publishing/) on
     the **tarball only** (`bin: cuedoc`, project
     `github.com/salotz/cuedoc`), attests files, signs with the workflow
     OIDC identity, uploads `packslip.sigstore.json`.
6. After a trusted first green tag, write the signer pin
   ([ADR 0005](../design/decisions/0005-packslip-releases.md)):

   ```sh
   mise run packslip:pin -- vB.R.G
   packslip verify packslip.sigstore.json --pin "$(cat .config/packslip_signer_fingerprint.str)"
   ```

   Do not invent a fingerprint. Uses the mise-pinned `packslip` (`1.12.0`).

8. Operators install with mise:

   ```sh
   mise use -g packslip:github.com/salotz/cuedoc
   ```

**Do not** move packslip signing to a different workflow file without
planning a consumer trust reset (packslip pins the **workflow path**
`.github/workflows/release.yml`).

## JavaScript packages

Not published to the npm registry ([ADR 0002](../design/decisions/0002-npm-packages.md),
[ADR 0006](../design/decisions/0006-js-git-releases.md)).
They share the CLI’s `vB.R.G` git tag. Hosts install from git (or
`file:`). User-facing steps: [install](../website/src/content/docs/docs/getting-started/install.mdoc).

Pin a cut with npm’s `::` fragment (`path:` + commit-ish):

```json
{
  "dependencies": {
    "cuedoc": "github:salotz/cuedoc#v0.0.1::path:packages/js",
    "cuedoc-astro": "github:salotz/cuedoc#v0.0.1::path:packages/astro"
  }
}
```

`cuedoc-astro` peers on `cuedoc` (`*`) and Astro 7. Install both at
the same tag. This repo’s website depends on both via
`file:../packages/…` and is not itself a released package.

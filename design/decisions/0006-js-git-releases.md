# 6. JavaScript packages share the product git tag

## Status

Accepted

## Context

The Go CLI cuts releases as git tags `vB.R.G` plus packslip
([ADR 0004](./0004-growth-versioning.md),
[ADR 0005](./0005-packslip-releases.md)). The TypeScript packages
`cuedoc` (`packages/js`) and `cuedoc-astro` (`packages/astro`) are
installed from **this git repository**, not the npm registry
([ADR 0002](./0002-npm-packages.md)). Hosts still need a way to pin a
cut, not only `main`.

`package.json` `version` is display identity (`npm ls`). Resolution
for git installs is the **git ref**, plus a subdirectory.

npm (and pnpm) parse the fragment as `::`-separated attrs
(`npm-package-arg`): a commit-ish and `path:`.

## Decision

- **One product version.** `cuedoc` and `cuedoc-astro` use the same
  Growth Versioning `B.R.G` as the CLI. There are no `js/v…` tags and
  no npm publish.
- On a release commit, both packages’ `package.json` `version` fields
  **equal** that `B.R.G` (no leading `v`). The example site
  (`website/`) is not a released package; leave its version alone.
- Keep `"private": true` so `npm publish` is refused.
- **Consumer pin** (npm; pnpm accepts the same `::` form):

  ```json
  {
    "dependencies": {
      "cuedoc": "github:salotz/cuedoc#v0.0.1::path:packages/js",
      "cuedoc-astro": "github:salotz/cuedoc#v0.0.1::path:packages/astro"
    }
  }
  ```

  Default-branch (moves): `#path:packages/js` with no commit-ish.
  Install **both** at the same tag; `cuedoc-astro` peers on `cuedoc`
  with `*`.
- **Bump path:** `mise run version-bump -- <part> --write` updates the
  two `package.json` files and does not commit. After the operator
  commits, `mise run version-bump -- <part> --tag`. `--tag` refuses
  unless those versions already equal the next `B.R.G`.

## Non-goals

- npm registry, GitHub Packages, jsr, or gitpkg.
- Independent version tuples for JS vs CLI.
- A `prepare` / build step; hosts compile the TypeScript sources.

## Consequences

- A JS pin is a git tag, not a registry range.
- `--write` and `--tag` are separate steps so the operator can review
  `package.json` (and CHANGELOG) before the tag.
- Packslip remains CLI-only. JS has no signed tarball.

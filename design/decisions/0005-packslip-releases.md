# 5. Packslip release manifests

## Status

Accepted

## Context

The Go CLI ships as a standalone binary. Operators should install via
**mise** with verified artifacts, not only a raw GitHub Release
download. salotz RFC 030 treats [packslip](https://packslip.dev/) as
the signed release / install metadata layer, complementary to
`.appinfo` usage context. Same shipping pattern as yerk ADR 024.

## Decision

- Publish a **packslip** bundle on every product release tag `vB.R.G`.
- Implementation: GitHub Actions job in
  [`.github/workflows/release.yml`](../../.github/workflows/release.yml)
  after release assets are uploaded, using
  [`jdx/packslip@v1`](https://github.com/jdx/packslip) (OIDC / keyless).
- **Project name:** `github.com/salotz/cuedoc`.
- **Primary install artifact:** `cuedoc-<B.R.G>-linux-x64.tar.gz`
  containing a single executable `cuedoc` at archive root
  (`CGO_ENABLED=0`). Packslip `bin: cuedoc` describes this tarball
  only (not the bare `.bin` or checksum file).
- **Permissions on the release job:** `contents: write`,
  `id-token: write`, `attestations: write`.
- **Consumer install:** `mise use … packslip:github.com/salotz/cuedoc`
  (mise 2026.9.2+). After the first trusted release, the signer
  fingerprint is the one-line file
  `.config/packslip_signer_fingerprint.str` (`packslip pin` on a
  trusted bundle; regenerate with `mise run packslip:pin`).
- **Workflow path stability:** keep packslip signing in
  `.github/workflows/release.yml` only. Moving the signing step
  changes the signer identity consumers remember.

## Non-goals (this ADR)

- Multi-OS/arch packslip artifacts (may extend the same workflow later).
- Completions / man / skills resources in the packslip.
- Publishing the JavaScript packages to the npm registry
  ([ADR 0002](./0002-npm-packages.md)).

## Consequences

- Release job is privileged (write + OIDC + attestations).
- First green tagged release is required before mise packslip install
  works. Do not invent a fingerprint before that.
- RFC 030 `.appinfo` remains usage/env context; packslip remains
  release identity—do not merge the two files.

# 4. Growth Versioning (salotz RFC 002)

## Status

Accepted

## Context

The Go CLI stamps identity via `internal/version` (`-version`, release
assets, packslip). The tree had no tag scheme or bump path. Product
version must stay distinct from catalog `apiVersion` (`cuedoc/v1alpha1`)
and from `.appinfo/meta.toml` `version` (RFC 030 document version).

Operator preference is [salotz RFC 002](https://github.com/salotz/rfcs/tree/master/rfcs/salotz.002_semantic-changelog)
(Growth Versioning): SemVer-*shaped* numbers with different meanings
than classic MAJOR.MINOR.PATCH. Same product rules as yerk ADR 023.

## Decision

### Scheme

cuedoc **product versions** (the Go CLI, and git tags that cut a
release of this repository) use RFC 002 **Growth Versioning**:

```text
B.R.G
```

| Part | Name | Increments when |
| --- | --- | --- |
| **B** | Breakage | Any **breakage** change for end users |
| **R** | Regression | Noteworthy **regression** (hamstring, deprecation, noisier, …) |
| **G** | Growth | Noteworthy **growth** (feature, repair, clarity, …) |

Rules applied here:

- Three non-negative integers separated by dots.
- Incrementing **B** resets **G** to `0`.
- Incrementing **R** does **not** reset **G**.
- While **B is 0**, user-facing breakages bump **R**, not **B**.
- **G**-only bumps should be safe for users who avoid breakage/regression intent.

### Tag and string form

- Git tags: **`vB.R.G`** (leading `v`, e.g. `v0.0.1`).
- Binary stamp (`internal/version.Version`): **`B.R.G` without the `v`**.
- Untagged developer builds stay on `0.0.0-dev` (or an env override).

### What this is *not*

| Surface | Scheme |
| --- | --- |
| Product / CLI version | **B.R.G** (this ADR) |
| Catalog `apiVersion` | `cuedoc/v1alpha1` ([ADR 0001](./0001-json-catalog.md)) |
| `.appinfo/meta.toml` `version` | RFC 030 appinfo document version |

### Changelog

End-user [CHANGELOG.md](../../CHANGELOG.md) uses RFC 002 section names:
Improvements / Breakages / Regressions. Audience is users.

### Version source of truth

1. **Git tag `vB.R.G`** is the canonical release name.
2. The binary stamp **must match** that release’s `B.R.G`.

Do not bump a version on every merge. Unreleased trees stay on the
dev default until a release is cut.

**Operator bump path:** `mise run version-show` /
`mise run version-bump -- <growth|regression|breakage> [--tag] [--push]`
([`.tasks/version-bump`](../../.tasks/version-bump)). Dry-run is
default; `--tag` writes an annotated tag on `HEAD`. SemVer-shaped
aliases `patch`/`minor`/`major` map by tuple position only (G/R/B).

## Consequences

- Release CI stamps `Version` from the tag.
- Docs say **Growth Versioning / B.R.G (RFC 002)**, not “SemVer”,
  when explaining product bumps.
- JavaScript packages share this `B.R.G` via the same git tag
  ([ADR 0006](./0006-js-git-releases.md)); they are not published to
  npm.

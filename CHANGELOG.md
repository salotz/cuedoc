# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
with modifications from [salotz RFC 002](https://github.com/salotz/rfcs/tree/master/rfcs/salotz.002_semantic-changelog)
(Growth Versioning `B.R.G`; [ADR 0004](./design/decisions/0004-growth-versioning.md)).
Audience is end users.

## [Unreleased]

### Improvements

- Module, package, and file headings can show **Source** (GitHub folder or blob) from host configuration; off-site links open in a new tab with an external-link icon
- Download is hidden unless the host passes `downloadHref` or `downloadZip` (catalog zip of `cue.mod/module.cue` plus authored `.cue` sources)

## [0.0.1] - 2026-12-15

First tagged release.

### Improvements

- Go CLI (`cuedoc`) that extracts a JSON catalog (`cuedoc/v1alpha1`) from CUE module roots
- JavaScript `cuedoc` package for catalog types and helpers
- `cuedoc-astro` Astro UI kit for module and package pages
- Authoring schema `salotz.info/cuedoc`
- Example Starlight site with catalog pages, a user guide, and source listings
- GitHub Release with a packslip-signed linux/x64 archive (`mise use -g packslip:github.com/salotz/cuedoc`)
- JavaScript packages install from this git repository at the same tag (`github:salotz/cuedoc#v0.0.1::path:packages/js`)

[Unreleased]: https://github.com/salotz/cuedoc/compare/v0.0.1...HEAD
[0.0.1]: https://github.com/salotz/cuedoc/releases/tag/v0.0.1

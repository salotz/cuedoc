# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
with modifications from [salotz RFC 002](https://github.com/salotz/rfcs/tree/master/rfcs/salotz.002_semantic-changelog)
(Growth Versioning `B.R.G`; [ADR 0004](./design/decisions/0004-growth-versioning.md)).
Audience is end users.

## [Unreleased]

## [0.0.0] - 2026-12-14

Pre-release snapshot of the in-tree tools and example site. Not a git
tag; the first tagged product release will be `v0.0.1` (or a manual
`v0.0.0` if that snapshot is shipped as-is).

### Improvements

- Go CLI (`cuedoc`) that extracts a JSON catalog (`cuedoc/v1alpha1`) from CUE module roots
- JavaScript `cuedoc` package for catalog types and helpers
- `cuedoc-astro` Astro UI kit for module and package pages
- Authoring schema `salotz.info/cuedoc`
- Example Starlight site with catalog pages, a user guide, and source listings

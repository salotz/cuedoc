# JavaScript packages

Two packages, both from **this git repository**, never from the npm
registry.

| Package | Path | Role |
|---------|------|------|
| `cuedoc` | `packages/js` | Catalog types and helpers |
| `cuedoc-astro` | `packages/astro` | Astro layout, views, default theme |

Install: [how to install](../how-to/install.md).

## `cuedoc`

```ts
import {
	parseCatalog,
	packageByImportPath,
	packageHref,
	definitionHref,
	type Catalog,
	type HrefFor,
} from 'cuedoc'
```

`parseCatalog` checks `apiVersion` / `kind`.

Default package URLs are `/packages/<importPath>/`. A host that uses
other routes passes `hrefFor`:

```ts
const hrefFor: HrefFor = (importPath) => `/schema/${importPath}/`
```

Thread `hrefFor` into `Layout`, `CatalogHome`, `PackagePage`, and
definition links.

## `cuedoc-astro`

Peer: Astro 7 and `cuedoc`.

| Export | Use |
|--------|-----|
| `cuedoc-astro/theme.css` | Default `--cuedoc-*` tokens |
| `cuedoc-astro/layouts/Layout.astro` | Sidebar + main slot |
| `cuedoc-astro/views/CatalogHome.astro` | Package index |
| `cuedoc-astro/views/PackagePage.astro` | One package |

Override tokens in the host (see this repo’s
[`website/src/theme.css`](../../website/src/theme.css)):

`--cuedoc-bg`, `--cuedoc-fg`, `--cuedoc-muted`, `--cuedoc-card`,
`--cuedoc-line`, `--cuedoc-accent`, `--cuedoc-code-bg`,
`--cuedoc-side`, `--cuedoc-font-sans`, `--cuedoc-font-mono`.

CUE snippets use Astro `<Code lang="cue">`. Definition names become
links when they resolve in the catalog.

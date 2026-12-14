# Host an Astro site

A host is a thin Astro app: generate catalog JSON, load it, render
`cuedoc-astro` views. Do not copy CUE sources into `src/`.

This repo’s [`website/`](../../website/) is one host (landing + two
catalogs). Yours can be smaller.

## 1. Depend on the git packages

See [Install](./install.md). Astro 7 as usual for the host.

Vite must see the TypeScript sources (no publish step):

```js
// astro.config.mjs
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'

export default defineConfig({
	trailingSlash: 'always',
	vite: {
		ssr: {
			noExternal: ['cuedoc', 'cuedoc-astro'],
		},
	},
})
```

If the packages are `file:` checkouts, add `resolve.alias` for
`cuedoc` to `packages/js` (this repo’s website does that).

## 2. Extract before build

```sh
cuedoc -o src/catalog.json ./path/to/cue/module
```

Or write JSON under `.generated/` and import it. Refresh on
`prebuild` / `predev`.

## 3. Routes

Import paths contain slashes, so use a rest param:

```
src/pages/index.astro          → catalog home
src/pages/[...pkg].astro       → one package
```

```astro
---
import { parseCatalog, packageByImportPath } from 'cuedoc'
import Layout from 'cuedoc-astro/layouts/Layout.astro'
import CatalogHome from 'cuedoc-astro/views/CatalogHome.astro'
import PackagePage from 'cuedoc-astro/views/PackagePage.astro'
import catalogJson from '../catalog.json'
import 'cuedoc-astro/theme.css'

const catalog = parseCatalog(catalogJson)
---

<Layout title="Schemas" packages={catalog.packages}>
	<CatalogHome catalog={catalog} />
</Layout>
```

Package page: `getStaticPaths` from `catalog.packages`, then
`PackagePage` for `packageByImportPath(catalog, Astro.params.pkg)`.

Default links are `/packages/<importPath>/`. If your routes differ,
pass `hrefFor` on `Layout` and `PackagePage`.

## 4. Theme

Import `cuedoc-astro/theme.css`, then override `--cuedoc-*` on
`html` or `:root`. No extra highlighter package.

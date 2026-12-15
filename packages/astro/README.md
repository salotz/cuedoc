# cuedoc-astro

Astro layout, catalog views, and default theme for a cuedoc JSON
catalog. Peers on [`cuedoc`](../js/) and Astro 7.

Installed from **git**, not the npm registry.
Same product tag as the CLI (`#vB.R.G::path:packages/astro`).
See [install](../../website/src/content/docs/docs/getting-started/install.mdoc),
[Astro reference](../../website/src/content/docs/docs/reference/astro.mdoc), and
[host an Astro site](../../website/src/content/docs/docs/guides/host-an-astro-site.mdoc).

A host site supplies routes and catalog JSON. Restyle by overriding
`--cuedoc-*` tokens. `ModulePage` is the module overview (`sourceHref` /
`downloadHref` / `downloadZip` are optional host links);
`PackagePage` links the module name back to it.

CUE snippets use Astro’s `<Code />` (Shiki). Definition names in the
catalog link to that definition’s page. Examples come from
`_cuedoc.examples` and `_cuedoc.files.<stem>.examples`.

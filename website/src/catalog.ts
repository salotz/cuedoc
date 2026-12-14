import { parseCatalog, type Catalog, type Package } from 'cuedoc'
import catalogJson from '../.generated/catalog.json'

export const GITHUB_REPO = 'https://github.com/salotz/cuedoc'

export function loadSiteCatalog(): Catalog {
	return parseCatalog(catalogJson)
}

export function isProductPackage(pkg: Package | string): boolean {
	const path = typeof pkg === 'string' ? pkg : pkg.importPath
	return path === 'salotz.info/cuedoc' || path.startsWith('salotz.info/cuedoc/')
}

export function productPackages(catalog: Catalog): Package[] {
	return catalog.packages.filter((pkg) => isProductPackage(pkg))
}

export function examplePackages(catalog: Catalog): Package[] {
	return catalog.packages.filter((pkg) => !isProductPackage(pkg))
}

/** Astro `base`, always a trailing slash (`/` or `/cuedoc/`). */
export function siteRoot(): string {
	return import.meta.env.BASE_URL
}

export function withBase(path: string): string {
	if (/^https?:\/\//.test(path)) {
		return path
	}
	const rel = path.replace(/^\/+/, '')
	if (!rel) {
		return siteRoot()
	}
	return `${siteRoot()}${rel}`
}

export function sitePackageHref(importPath: string): string {
	const area = isProductPackage(importPath) ? 'schema' : 'examples'
	return withBase(`/${area}/${importPath}/`)
}

export const siteNav = [
	{ href: withBase('/'), label: 'Home' },
	{ href: withBase('/guide/'), label: 'Guide' },
	{ href: withBase('/schema/'), label: 'Schema' },
	{ href: withBase('/examples/'), label: 'Examples' },
	{ href: GITHUB_REPO, label: 'GitHub' },
]

export function docsNav(area: 'schema' | 'examples'): { href: string; label: string }[] {
	const other = withBase(area === 'schema' ? '/examples/' : '/schema/')
	return siteNav.filter((link) => link.href !== other)
}

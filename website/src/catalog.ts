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

export function sitePackageHref(importPath: string): string {
	const base = isProductPackage(importPath) ? '/schema' : '/examples'
	return `${base}/${importPath}/`
}

export const siteNav = [
	{ href: '/', label: 'Home' },
	{ href: '/schema/', label: 'Schema' },
	{ href: '/examples/', label: 'Examples' },
	{ href: GITHUB_REPO, label: 'GitHub' },
]

export function docsNav(area: 'schema' | 'examples'): { href: string; label: string }[] {
	const other = area === 'schema' ? '/examples/' : '/schema/'
	return siteNav.filter((link) => link.href !== other)
}

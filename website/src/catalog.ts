import {
	catalogModules,
	definitionAnchor,
	fileAnchor,
	fileSections,
	parseCatalog,
	type Catalog,
	type Module,
	type Package,
} from 'cuedoc'
import catalogJson from '../.generated/catalog.json'

export const GITHUB_REPO = 'https://github.com/salotz/cuedoc'

export function loadSiteCatalog(): Catalog {
	return parseCatalog(catalogJson)
}

export function isProductPackage(pkg: Package | string): boolean {
	const path = typeof pkg === 'string' ? pkg : pkg.importPath
	return path === 'salotz.info/cuedoc' || path.startsWith('salotz.info/cuedoc/')
}

export function isProductModule(mod: Module | string): boolean {
	const path = typeof mod === 'string' ? mod : mod.path
	return path === 'salotz.info/cuedoc' || path.startsWith('salotz.info/cuedoc/')
}

export function productPackages(catalog: Catalog): Package[] {
	return catalog.packages.filter((pkg) => isProductPackage(pkg))
}

export function examplePackages(catalog: Catalog): Package[] {
	return catalog.packages.filter((pkg) => !isProductPackage(pkg))
}

export function productModules(catalog: Catalog): Module[] {
	return catalogModules(catalog).filter((mod) => isProductModule(mod))
}

export function exampleModules(catalog: Catalog): Module[] {
	return catalogModules(catalog).filter((mod) => !isProductModule(mod))
}

/** Starlight outline: file headings, then definitions. */
export function packageHeadings(pkg: Package) {
	return fileSections(pkg).flatMap((section) => [
		{
			depth: 2,
			slug: fileAnchor(section.path),
			text: section.path || pkg.name,
		},
		...section.definitions.map((def) => ({
			depth: 3,
			slug: definitionAnchor(def.name),
			text: def.name,
		})),
	])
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

export function sitePackagePath(importPath: string): string {
	const area = isProductPackage(importPath) ? 'schema' : 'examples'
	return `/${area}/${importPath}/`
}

export function sitePackageHref(importPath: string): string {
	return withBase(sitePackagePath(importPath))
}

export function siteModulePath(modulePath: string): string {
	const area = isProductModule(modulePath) ? 'schema' : 'examples'
	return `/${area}/module/${modulePath}/`
}

export function siteModuleHref(modulePath: string): string {
	return withBase(siteModulePath(modulePath))
}

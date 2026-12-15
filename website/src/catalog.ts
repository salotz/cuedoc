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

const GITHUB_TREE = `${GITHUB_REPO}/tree/main`

/** Host links for module pages. Omit `download` to hide that control. */
const MODULE_LINKS: Record<string, { source?: string; download?: string | 'zip' }> = {
	'salotz.info/cuedoc': {
		source: `${GITHUB_TREE}/schema`,
		download: 'zip',
	},
	'example.com/isbn': {
		source: `${GITHUB_TREE}/examples/isbn`,
		download: 'zip',
	},
	'example.com/library': {
		source: `${GITHUB_TREE}/examples/library`,
		download: 'zip',
	},
}

export function siteModuleSourceHref(modulePath: string): string | undefined {
	return MODULE_LINKS[modulePath]?.source
}

export function siteModuleDownloadHref(modulePath: string): string | undefined {
	const download = MODULE_LINKS[modulePath]?.download
	if (!download || download === 'zip') {
		return undefined
	}
	return download
}

export function siteModuleDownloadZip(modulePath: string): boolean {
	return MODULE_LINKS[modulePath]?.download === 'zip'
}

function joinHref(base: string, ...parts: (string | undefined)[]): string {
	let out = base.replace(/\/+$/, '')
	for (const part of parts) {
		const rel = (part ?? '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
		if (rel) {
			out += `/${rel}`
		}
	}
	return out
}

export function sitePackageSourceHref(pkg: Package): string | undefined {
	const root = siteModuleSourceHref(pkg.module)
	if (!root) {
		return undefined
	}
	return joinHref(root, pkg.dir)
}

export function siteFileSourceHref(pkg: Package, filePath: string): string | undefined {
	const pkgSrc = sitePackageSourceHref(pkg)
	if (!pkgSrc) {
		return undefined
	}
	const file = filePath.replace(/\\/g, '/').replace(/^\/+/, '')
	if (!file) {
		return undefined
	}
	return joinHref(pkgSrc.replace('/tree/', '/blob/'), file)
}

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

/** Astro `base`, always a trailing slash. */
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

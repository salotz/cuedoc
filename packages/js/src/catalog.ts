export const API_VERSION = 'cuedoc/v1alpha1'
export const KIND_CATALOG = 'Catalog'

export type Catalog = {
	apiVersion: string
	kind: string
	packages: Package[]
}

export type Package = {
	importPath: string
	module: string
	name: string
	dir?: string
	doc?: string
	imports?: Import[]
	definitions?: Definition[]
	examples?: Example[]
}

export type Import = {
	path: string
	alias?: string
}

export type Definition = {
	name: string
	doc?: string
	kind: string
	cue: string
	fields?: Field[]
}

export type Field = {
	name: string
	optional?: boolean
	definition?: boolean
	doc?: string
	kind?: string
	cue?: string
}

export type Example = {
	name: string
	doc?: string
	cue: string
}

export function parseCatalog(json: string | unknown): Catalog {
	const data = (typeof json === 'string' ? JSON.parse(json) : json) as Catalog
	if (!data || typeof data !== 'object') {
		throw new Error('catalog is not an object')
	}
	if (data.apiVersion !== API_VERSION) {
		throw new Error(`unsupported catalog apiVersion: ${String(data.apiVersion)}`)
	}
	if (data.kind !== KIND_CATALOG) {
		throw new Error(`unsupported catalog kind: ${String(data.kind)}`)
	}
	if (!Array.isArray(data.packages)) {
		throw new Error('catalog.packages must be an array')
	}
	return data
}

export function packageByImportPath(catalog: Catalog, importPath: string): Package | undefined {
	return catalog.packages.find((pkg) => pkg.importPath === importPath)
}

export function packageHref(importPath: string): string {
	return `/packages/${importPath}/`
}

export function definitionAnchor(name: string): string {
	return name.replace(/^#/, '')
}

export function definitionHref(importPath: string, name: string): string {
	return `${packageHref(importPath)}#${definitionAnchor(name)}`
}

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
	examples?: Example[]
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
	def?: string
}

export type DefinitionRef = {
	start: number
	end: number
	text: string
	name: string
	alias?: string
}

export type CueTextPart =
	| { type: 'text'; value: string }
	| { type: 'link'; value: string; href: string }

export type HrefFor = (importPath: string) => string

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

export function definitionHref(importPath: string, name: string, hrefFor: HrefFor = packageHref): string {
	return `${hrefFor(importPath)}#${definitionAnchor(name)}`
}

const DEF_NAME = /^#[A-Za-z][A-Za-z0-9_]*/
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*/

function identContinue(ch: string | undefined): boolean {
	return ch !== undefined && /[A-Za-z0-9_]/.test(ch)
}

function matchAt(src: string, i: number, re: RegExp): string | undefined {
	const m = re.exec(src.slice(i))
	return m ? m[0] : undefined
}

// findDefinitionRefs locates #Name and alias.#Name in a CUE snippet.
// Skips string literals and line comments.
export function findDefinitionRefs(src: string): DefinitionRef[] {
	const out: DefinitionRef[] = []
	let i = 0
	let inString: string | null = null
	while (i < src.length) {
		const c = src[i]
		if (inString) {
			if (c === '\\' && inString !== '`') {
				i += 2
				continue
			}
			if (c === inString) {
				inString = null
			}
			i++
			continue
		}
		if (c === '"' || c === "'" || c === '`') {
			inString = c
			i++
			continue
		}
		if (c === '/' && src[i + 1] === '/') {
			const nl = src.indexOf('\n', i)
			i = nl === -1 ? src.length : nl
			continue
		}
		if (c === '#') {
			const name = matchAt(src, i, DEF_NAME)
			if (name && (i === 0 || !identContinue(src[i - 1]))) {
				out.push({ start: i, end: i + name.length, text: name, name })
				i += name.length
				continue
			}
			i++
			continue
		}
		if (/[A-Za-z_]/.test(c)) {
			const ident = matchAt(src, i, IDENT)
			if (
				ident &&
				src[i + ident.length] === '.' &&
				src[i + ident.length + 1] === '#'
			) {
				const name = matchAt(src, i + ident.length + 1, DEF_NAME)
				if (name) {
					const end = i + ident.length + 1 + name.length
					out.push({
						start: i,
						end,
						text: src.slice(i, end),
						alias: ident,
						name,
					})
					i = end
					continue
				}
			}
			i += ident ? ident.length : 1
			continue
		}
		i++
	}
	return out
}

function importIdent(imp: Import): string {
	if (imp.alias) {
		return imp.alias
	}
	const parts = imp.path.split('/').filter(Boolean)
	return parts[parts.length - 1] ?? imp.path
}

function importPathForAlias(pkg: Package, alias: string): string | undefined {
	for (const imp of pkg.imports ?? []) {
		if (importIdent(imp) === alias) {
			return imp.path
		}
	}
	return undefined
}

function packageHasDef(pkg: Package, name: string): boolean {
	return (pkg.definitions ?? []).some((d) => d.name === name)
}

export function resolveDefinitionRef(
	catalog: Catalog,
	from: Package,
	ref: Pick<DefinitionRef, 'alias' | 'name'>,
): { importPath: string; name: string } | undefined {
	if (ref.alias) {
		const path = importPathForAlias(from, ref.alias)
		if (!path) {
			return undefined
		}
		const pkg = packageByImportPath(catalog, path)
		if (!pkg || !packageHasDef(pkg, ref.name)) {
			return undefined
		}
		return { importPath: pkg.importPath, name: ref.name }
	}
	if (packageHasDef(from, ref.name)) {
		return { importPath: from.importPath, name: ref.name }
	}
	return undefined
}

export function linkifyCueParts(
	text: string,
	catalog: Catalog,
	pkg: Package,
	hrefFor: HrefFor = packageHref,
): CueTextPart[] {
	const refs = findDefinitionRefs(text)
	const parts: CueTextPart[] = []
	let i = 0
	for (const ref of refs) {
		const resolved = resolveDefinitionRef(catalog, pkg, ref)
		if (!resolved) {
			continue
		}
		if (ref.start > i) {
			parts.push({ type: 'text', value: text.slice(i, ref.start) })
		}
		parts.push({
			type: 'link',
			value: text.slice(ref.start, ref.end),
			href: definitionHref(resolved.importPath, resolved.name, hrefFor),
		})
		i = ref.end
	}
	if (i < text.length) {
		parts.push({ type: 'text', value: text.slice(i) })
	}
	if (parts.length === 0) {
		return [{ type: 'text', value: text }]
	}
	return parts
}

const SIMPLE_KINDS = new Set(['bool', 'bytes', 'float', 'int', 'null', 'number', 'string'])

// fieldLeafKind is the evaluated scalar kind when the declared type
// names another definition (isbnmod.#ISBN → string). Empty for structs,
// lists, and types that are already the leaf (string, int & >0).
export function fieldLeafKind(field: Field): string | undefined {
	const kind = field.kind?.trim()
	if (!kind || !SIMPLE_KINDS.has(kind)) {
		return undefined
	}
	const cue = field.cue?.trim() ?? ''
	if (!cue || cue === kind) {
		return undefined
	}
	if (findDefinitionRefs(cue).length === 0) {
		return undefined
	}
	return kind
}

const PATTERN_MAP = /^\{\s*\[([^\]]+)\]:\s*([\s\S]+)\s*\}$/

function hasExtraStructFields(value: string): boolean {
	return /(?:^|[,\n])\s*[A-Za-z_#][\w]*\s*\??\s*:/.test(value)
}

// compactCueType folds a pattern-only map onto one line:
// `{ [string]: _ }`. Other CUE is left as written.
export function compactCueType(cue: string): string {
	const t = cue.trim()
	const m = PATTERN_MAP.exec(t)
	if (!m) {
		return t
	}
	const key = m[1].trim()
	const value = m[2].trim().replace(/\s+/g, ' ')
	if (hasExtraStructFields(value)) {
		return t
	}
	return `{ [${key}]: ${value} }`
}

// fieldMapKind is "map" when the declared type is a pattern-only
// struct (`{ [string]: _ }`). Empty for ordinary structs.
export function fieldMapKind(field: Field): string | undefined {
	if (field.kind?.trim() !== 'struct') {
		return undefined
	}
	const compact = compactCueType(field.cue ?? '')
	if (!PATTERN_MAP.test(compact) || hasExtraStructFields(compact.replace(/^\{/, '').replace(/\}$/, ''))) {
		return undefined
	}
	return 'map'
}

export type DocBlock =
	| { type: 'prose'; text: string }
	| { type: 'code'; text: string }

function isIndented(line: string): boolean {
	return line.startsWith('\t') || line.startsWith('  ')
}

function dedent(lines: string[]): string {
	const nonempty = lines.filter((line) => line.trim() !== '')
	if (nonempty.length === 0) {
		return ''
	}
	let prefix = nonempty[0].match(/^(\s*)/)?.[1] ?? ''
	for (const line of nonempty) {
		while (prefix && !line.startsWith(prefix)) {
			prefix = prefix.slice(0, -1)
		}
	}
	return lines.map((line) => (line.startsWith(prefix) ? line.slice(prefix.length) : line)).join('\n')
}

// splitDocBlocks turns godoc-style comments into prose vs indented code.
export function splitDocBlocks(src: string): DocBlock[] {
	const lines = src.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n')
	const blocks: DocBlock[] = []
	let i = 0
	while (i < lines.length) {
		const line = lines[i] ?? ''
		if (line.trim() === '') {
			i++
			continue
		}
		if (isIndented(line)) {
			const chunk: string[] = []
			while (i < lines.length && (lines[i] === '' || isIndented(lines[i] ?? ''))) {
				chunk.push(lines[i] ?? '')
				i++
			}
			while (chunk.length > 0 && chunk[0] === '') {
				chunk.shift()
			}
			while (chunk.length > 0 && chunk[chunk.length - 1] === '') {
				chunk.pop()
			}
			const text = dedent(chunk)
			if (text) {
				blocks.push({ type: 'code', text })
			}
			continue
		}
		const chunk: string[] = []
		while (i < lines.length && (lines[i] ?? '').trim() !== '' && !isIndented(lines[i] ?? '')) {
			chunk.push(lines[i] ?? '')
			i++
		}
		blocks.push({ type: 'prose', text: chunk.join('\n') })
	}
	return blocks
}

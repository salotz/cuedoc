export const API_VERSION = 'cuedoc/v1alpha1'
export const KIND_CATALOG = 'Catalog'

export type Catalog = {
	apiVersion: string
	kind: string
	modules?: Module[]
	packages: Package[]
}

export type Module = {
	path: string
	description?: string
	languageVersion?: string
	sourceKind?: string
	deps?: ModuleDep[]
	files?: ModuleFile[]
}

export type ModuleFile = {
	path: string
	source: string
}

export type ModuleDep = {
	path: string
	version?: string
}

export type Package = {
	importPath: string
	module: string
	name: string
	dir?: string
	doc?: string
	files?: File[]
	imports?: Import[]
	definitions?: Definition[]
	examples?: Example[]
}

export type File = {
	path: string
	doc?: string
	source?: string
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
	file?: string
	line?: number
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

export type ModuleHrefFor = (modulePath: string) => string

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
	if (data.modules !== undefined && !Array.isArray(data.modules)) {
		throw new Error('catalog.modules must be an array')
	}
	return data
}

export function packageByImportPath(catalog: Catalog, importPath: string): Package | undefined {
	return catalog.packages.find((pkg) => pkg.importPath === importPath)
}

/** First non-empty line of a docstring (Python-style summary). */
export function docSummary(src?: string): string {
	if (!src) {
		return ''
	}
	for (const line of src.replace(/\r\n/g, '\n').split('\n')) {
		const t = line.trim()
		if (t) {
			return t
		}
	}
	return ''
}

export function packageHref(importPath: string): string {
	return `/packages/${importPath}/`
}

export function moduleHref(modulePath: string): string {
	return `/modules/${modulePath}/`
}

export function moduleByPath(catalog: Catalog, path: string): Module | undefined {
	return catalogModules(catalog).find((mod) => mod.path === path)
}

/** Modules listed in the catalog, or derived from package.module. */
export function catalogModules(catalog: Catalog): Module[] {
	if (catalog.modules && catalog.modules.length > 0) {
		return catalog.modules
	}
	const seen = new Set<string>()
	const out: Module[] = []
	for (const pkg of catalog.packages) {
		if (seen.has(pkg.module)) {
			continue
		}
		seen.add(pkg.module)
		out.push({ path: pkg.module })
	}
	return out
}

export function packagesInModule(catalog: Catalog, modulePath: string): Package[] {
	return catalog.packages.filter((pkg) => pkg.module === modulePath)
}

/** Path of a package inside its module (`loan`, or the package name at the root). */
export function packageRelPath(pkg: Package): string {
	if (pkg.importPath === pkg.module) {
		return pkg.name
	}
	if (pkg.importPath.startsWith(`${pkg.module}/`)) {
		return pkg.importPath.slice(pkg.module.length + 1)
	}
	return pkg.name
}

export function packageAnchor(importPath: string): string {
	if (!importPath) {
		return 'pkg'
	}
	const slug = importPath.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
	return `pkg-${slug || 'package'}`
}

/** Module path without a `@vN` suffix (deps keys include the major). */
export function modulePathBare(path: string): string {
	const at = path.lastIndexOf('@')
	if (at <= 0) {
		return path
	}
	return path.slice(0, at)
}

/** Last path segment of a module, used as the zip root folder. */
export function moduleArchiveStem(path: string): string {
	const parts = modulePathBare(path).split('/').filter(Boolean)
	return parts[parts.length - 1] || 'module'
}

export function moduleArchiveName(path: string): string {
	return `${moduleArchiveStem(path)}.zip`
}

export type ModuleArchiveFile = {
	path: string
	source: string
}

/** Zip members for a module download (`<stem>/cue.mod/module.cue`, …). */
export function moduleArchiveFiles(mod: Module): ModuleArchiveFile[] {
	const stem = moduleArchiveStem(mod.path)
	const out: ModuleArchiveFile[] = []
	for (const file of mod.files ?? []) {
		const rel = file.path.replace(/\\/g, '/').replace(/^\/+/, '')
		if (!rel) {
			continue
		}
		out.push({ path: `${stem}/${rel}`, source: file.source ?? '' })
	}
	return out
}

export function definitionAnchor(name: string): string {
	return name.replace(/^#/, '')
}

export function definitionHref(importPath: string, name: string, hrefFor: HrefFor = packageHref): string {
	return `${hrefFor(importPath)}#${definitionAnchor(name)}`
}

export type FileSection = {
	path: string
	doc?: string
	source?: string
	examples?: Example[]
	definitions: Definition[]
}

/** Heading id for a source file on a package page. */
export function fileAnchor(path: string): string {
	if (!path) {
		return 'package'
	}
	const slug = path
		.replace(/\\/g, '/')
		.replace(/[^A-Za-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
	return `file-${slug || 'source'}`
}

/** Id for a line in an embedded source listing, or the listing itself. */
export function fileLineAnchor(path: string, line?: number): string {
	const base = fileAnchor(path)
	if (!line || line < 1) {
		return `${base}-source`
	}
	return `${base}-L${line}`
}

/** Group definitions under catalog files, then any leftover paths. */
export function fileSections(pkg: Package): FileSection[] {
	const files = pkg.files ?? []
	const defs = pkg.definitions ?? []
	const seen = new Set<string>()
	const out: FileSection[] = []
	for (const file of files) {
		seen.add(file.path)
		out.push({
			path: file.path,
			doc: file.doc,
			source: file.source,
			examples: file.examples,
			definitions: defs.filter((def) => def.file === file.path),
		})
	}
	const extra = new Map<string, Definition[]>()
	const unfiled: Definition[] = []
	for (const def of defs) {
		if (!def.file) {
			unfiled.push(def)
			continue
		}
		if (seen.has(def.file)) {
			continue
		}
		const list = extra.get(def.file) ?? []
		list.push(def)
		extra.set(def.file, list)
	}
	for (const [path, definitions] of extra) {
		out.push({ path, definitions })
	}
	if (unfiled.length > 0) {
		out.push({ path: '', definitions: unfiled })
	}
	return out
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

export type CueTypeParts = {
	type: string
	constraints?: string
}

const BOUND_CONJUNCT = /^(?:>=|<=|==|!=|=~|!~|[<>])/

function splitTopLevelAmpersand(src: string): string[] {
	const out: string[] = []
	let buf = ''
	let depth = 0
	let quote: string | undefined
	let escape = false
	for (const c of src) {
		if (quote) {
			buf += c
			if (escape) {
				escape = false
				continue
			}
			if (c === '\\') {
				escape = true
				continue
			}
			if (c === quote) {
				quote = undefined
			}
			continue
		}
		if (c === '"' || c === '`' || c === "'") {
			quote = c
			buf += c
			continue
		}
		if (c === '(' || c === '[' || c === '{') {
			depth++
			buf += c
			continue
		}
		if (c === ')' || c === ']' || c === '}') {
			depth = Math.max(0, depth - 1)
			buf += c
			continue
		}
		if (depth === 0 && c === '&') {
			const part = buf.trim()
			if (part) {
				out.push(part)
			}
			buf = ''
			continue
		}
		buf += c
	}
	const tail = buf.trim()
	if (tail) {
		out.push(tail)
	}
	return out
}

/** Pull CUE bounds (`>=1000`, `=~"..."`) off a conjunction into constraints. */
export function splitCueConstraints(cue: string): CueTypeParts {
	const t = compactCueType(cue)
	const parts = splitTopLevelAmpersand(t)
	if (parts.length < 2) {
		return { type: t }
	}
	const base: string[] = []
	const bounds: string[] = []
	for (const part of parts) {
		if (BOUND_CONJUNCT.test(part)) {
			bounds.push(part)
		} else {
			base.push(part)
		}
	}
	if (base.length === 0 || bounds.length === 0) {
		return { type: t }
	}
	return { type: base.join(' & '), constraints: bounds.join(' & ') }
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

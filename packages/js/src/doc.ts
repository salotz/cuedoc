import {
	linkifyCueParts,
	packageHref,
	type Catalog,
	type HrefFor,
	type Package,
} from './catalog.ts'

function escapeHtml(src: string): string {
	return src
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
}

function escapeAttr(src: string): string {
	return escapeHtml(src).replace(/'/g, '&#39;')
}

/** http(s), mailto, site-root paths, and fragments. Nothing else. */
export function safeDocHref(href: string): string | undefined {
	const t = href.trim()
	if (t === '' || t.includes('\\') || /[\s<>]/.test(t)) {
		return undefined
	}
	if (t.startsWith('#') || t.startsWith('/')) {
		return t
	}
	try {
		const u = new URL(t)
		if (u.protocol === 'http:' || u.protocol === 'https:' || u.protocol === 'mailto:') {
			return t
		}
	} catch {
		return undefined
	}
	return undefined
}

function renderCodeSpan(
	text: string,
	catalog: Catalog,
	pkg: Package,
	hrefFor: HrefFor,
): string {
	const inner = linkifyCueParts(text, catalog, pkg, hrefFor)
		.map((part) => {
			if (part.type === 'link') {
				return `<a href="${escapeAttr(part.href)}" class="cue-def">${escapeHtml(part.value)}</a>`
			}
			return escapeHtml(part.value)
		})
		.join('')
	return `<code>${inner}</code>`
}

function matchLink(src: string, i: number): { label: string; href: string; end: number } | undefined {
	if (src[i] !== '[') {
		return undefined
	}
	const close = src.indexOf(']', i + 1)
	if (close === -1 || src[close + 1] !== '(') {
		return undefined
	}
	const endParen = src.indexOf(')', close + 2)
	if (endParen === -1) {
		return undefined
	}
	const label = src.slice(i + 1, close)
	const href = src.slice(close + 2, endParen)
	if (label.includes('\n') || href.includes('\n')) {
		return undefined
	}
	return { label, href, end: endParen + 1 }
}

function findCloser(src: string, start: number, delim: string): number {
	const end = src.indexOf(delim, start)
	if (end === -1) {
		return -1
	}
	const inner = src.slice(start, end)
	if (inner === '' || inner.includes('\n')) {
		return -1
	}
	return end
}

function renderInline(
	src: string,
	catalog: Catalog,
	pkg: Package,
	hrefFor: HrefFor,
): string {
	let out = ''
	let i = 0
	while (i < src.length) {
		const c = src[i]
		if (c === '`') {
			const end = findCloser(src, i + 1, '`')
			if (end !== -1) {
				out += renderCodeSpan(src.slice(i + 1, end), catalog, pkg, hrefFor)
				i = end + 1
				continue
			}
		}
		if (c === '[') {
			const link = matchLink(src, i)
			if (link) {
				const href = safeDocHref(link.href)
				if (href) {
					out += `<a href="${escapeAttr(href)}">${renderInline(link.label, catalog, pkg, hrefFor)}</a>`
				} else {
					out += renderInline(link.label, catalog, pkg, hrefFor)
				}
				i = link.end
				continue
			}
		}
		if (src.startsWith('**', i)) {
			const end = findCloser(src, i + 2, '**')
			if (end !== -1) {
				out += `<strong>${renderInline(src.slice(i + 2, end), catalog, pkg, hrefFor)}</strong>`
				i = end + 2
				continue
			}
		}
		if (c === '*' && src[i + 1] !== ' ' && src[i + 1] !== '*') {
			const end = findCloser(src, i + 1, '*')
			if (end !== -1 && src[end - 1] !== ' ') {
				out += `<em>${renderInline(src.slice(i + 1, end), catalog, pkg, hrefFor)}</em>`
				i = end + 1
				continue
			}
		}
		let j = i + 1
		while (j < src.length) {
			const n = src[j]
			if (n === '`' || n === '[' || n === '*') {
				break
			}
			j++
		}
		out += escapeHtml(src.slice(i, j))
		i = j
	}
	return out
}

const UL = /^\s*[-*] /
const OL = /^\s*\d+\. /

function isUl(line: string): boolean {
	return UL.test(line)
}

function isOl(line: string): boolean {
	return OL.test(line)
}

function itemText(line: string, ordered: boolean): string {
	return ordered ? line.replace(/^\s*\d+\.\s+/, '') : line.replace(/^\s*[-*]\s+/, '')
}

/**
 * Markdown subset for CUE `//` comments: paragraphs, `*em*`, `**strong**`,
 * `` `code` ``, lists, and `[text](url)`. HTML is escaped.
 *
 * `` `#Name` `` / `` `alias.#Name` `` become definition links when they
 * resolve in the catalog.
 */
export function renderDocHtml(
	src: string,
	catalog: Catalog,
	pkg: Package,
	hrefFor: HrefFor = packageHref,
): string {
	const lines = src.replace(/\r\n/g, '\n').split('\n')
	const html: string[] = []
	let i = 0
	while (i < lines.length) {
		const line = lines[i] ?? ''
		if (line.trim() === '') {
			i++
			continue
		}
		if (isUl(line) || isOl(line)) {
			const ordered = isOl(line)
			const items: string[] = []
			while (i < lines.length) {
				const row = lines[i] ?? ''
				if (ordered ? !isOl(row) : !isUl(row)) {
					break
				}
				items.push(itemText(row, ordered))
				i++
			}
			const tag = ordered ? 'ol' : 'ul'
			html.push(
				`<${tag}>${items
					.map((item) => `<li>${renderInline(item, catalog, pkg, hrefFor)}</li>`)
					.join('')}</${tag}>`,
			)
			continue
		}
		const chunk: string[] = []
		while (i < lines.length) {
			const row = lines[i] ?? ''
			if (row.trim() === '' || isUl(row) || isOl(row)) {
				break
			}
			chunk.push(row)
			i++
		}
		html.push(`<p>${renderInline(chunk.join(' '), catalog, pkg, hrefFor)}</p>`)
	}
	return html.join('')
}

/** Emphasis, code, and links only. No paragraphs or lists. */
export function renderDocInline(
	src: string,
	catalog: Catalog,
	pkg: Package,
	hrefFor: HrefFor = packageHref,
): string {
	return renderInline(src.replace(/\r\n/g, '\n').replace(/\n+/g, ' ').trim(), catalog, pkg, hrefFor)
}

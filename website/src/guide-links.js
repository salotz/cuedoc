import path from 'node:path'

function withBase(base, rel) {
	const root = base.endsWith('/') ? base : `${base}/`
	const trimmed = rel.replace(/^\/+/, '')
	return trimmed ? `${root}${trimmed}` : root
}

export function rewriteHref(url, fromFile, { base, github, docsRoot, repoRoot }) {
	if (!url || /^(https?:|mailto:|#)/.test(url)) {
		return url
	}
	const hashIndex = url.indexOf('#')
	const pathname = hashIndex === -1 ? url : url.slice(0, hashIndex)
	const hash = hashIndex === -1 ? '' : url.slice(hashIndex)
	if (!pathname) {
		return url
	}
	const resolved = path.normalize(path.join(path.dirname(fromFile), pathname))
	const fromDocs = path.relative(docsRoot, resolved)
	if (!fromDocs.startsWith('..') && !path.isAbsolute(fromDocs)) {
		const posix = fromDocs.split(path.sep).join('/')
		if (posix === 'README.md' || posix === '') {
			return `${withBase(base, 'guide/')}${hash}`
		}
		if (posix.endsWith('.md')) {
			return `${withBase(base, `guide/${posix.slice(0, -3)}/`)}${hash}`
		}
	}
	const fromRepo = path.relative(repoRoot, resolved)
	if (!fromRepo.startsWith('..') && !path.isAbsolute(fromRepo)) {
		const posix = fromRepo.split(path.sep).join('/')
		const kind = /\.[A-Za-z0-9]+$/.test(posix) ? 'blob' : 'tree'
		return `${github}/${kind}/main/${posix}${hash}`
	}
	return url
}

export function rewriteMarkdown(src, fromFile, ctx) {
	return src.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_full, text, url) => {
		return `[${text}](${rewriteHref(url, fromFile, ctx)})`
	})
}

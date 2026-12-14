import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { marked } from 'marked'

import { rewriteMarkdown } from './guide-links.js'

const GITHUB = 'https://github.com/salotz/cuedoc'

export type GuidePage = {
	id: string
	title: string
	html: string
}

function resolveDocsRoot(): string {
	const tried: string[] = []
	const candidates = [
		fileURLToPath(new URL('../../docs', import.meta.url)),
		path.resolve(process.cwd(), '../docs'),
		path.resolve(process.cwd(), 'docs'),
	]
	for (const dir of candidates) {
		tried.push(dir)
		if (fs.existsSync(path.join(dir, 'README.md'))) {
			return dir
		}
	}
	throw new Error(
		`docs/README.md not found (cwd=${process.cwd()}; tried ${tried.join(', ')})`,
	)
}

function listMarkdown(dir: string): string[] {
	const out: string[] = []
	for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
		const abs = path.join(dir, name.name)
		if (name.isDirectory()) {
			out.push(...listMarkdown(abs))
		} else if (name.name.endsWith('.md')) {
			out.push(abs)
		}
	}
	return out
}

function pageId(docsRoot: string, abs: string): string {
	const rel = path.relative(docsRoot, abs).split(path.sep).join('/')
	return rel === 'README.md' ? 'index' : rel.replace(/\.md$/, '')
}

function titleOf(markdown: string, fallback: string): string {
	const m = markdown.match(/^#\s+(.+)$/m)
	return m?.[1]?.trim() ?? fallback
}

export function loadGuidePages(): GuidePage[] {
	const docsRoot = resolveDocsRoot()
	const repoRoot = path.resolve(docsRoot, '..')
	const ctx = {
		base: import.meta.env.BASE_URL || '/',
		github: GITHUB,
		docsRoot,
		repoRoot,
	}
	return listMarkdown(docsRoot).map((abs) => {
		const id = pageId(docsRoot, abs)
		const raw = fs.readFileSync(abs, 'utf8')
		const body = rewriteMarkdown(raw, abs, ctx)
		const html = marked.parse(body, { gfm: true, async: false }) as string
		return { id, title: titleOf(raw, id), html }
	})
}

export function loadGuidePage(id: string): GuidePage | undefined {
	return loadGuidePages().find((page) => page.id === id)
}

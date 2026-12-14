import assert from 'node:assert/strict'
import { test } from 'node:test'

import { API_VERSION, KIND_CATALOG, type Catalog, type Package } from './catalog.ts'
import { renderDocHtml, renderDocInline, safeDocHref } from './doc.ts'

const isbn: Package = {
	importPath: 'example.com/isbn',
	module: 'example.com/isbn',
	name: 'isbn',
	definitions: [
		{ name: '#ISBN', kind: 'string', cue: '#ISBN10 | #ISBN13' },
		{ name: '#ISBN10', kind: 'string', cue: '' },
		{ name: '#ISBN13', kind: 'string', cue: '' },
	],
}

const library: Package = {
	importPath: 'example.com/library',
	module: 'example.com/library',
	name: 'library',
	imports: [{ path: 'example.com/isbn', alias: 'isbnmod' }],
	definitions: [
		{ name: '#Author', kind: 'struct', cue: '' },
		{ name: '#Book', kind: 'struct', cue: '' },
	],
}

const catalog: Catalog = {
	apiVersion: API_VERSION,
	kind: KIND_CATALOG,
	packages: [isbn, library],
}

test('renderDocHtml formats markdown and linkifies code spans', () => {
	const html = renderDocHtml(
		'A catalogued edition. See `#Author` and `isbnmod.#ISBN`.\n\n- **required** `title`\n- optional *subtitle*',
		catalog,
		library,
	)
	assert.match(html, /<p>A catalogued edition\. See /)
	assert.match(
		html,
		/<a href="\/packages\/example.com\/library\/#Author" class="cue-def">#Author<\/a>/,
	)
	assert.match(
		html,
		/<a href="\/packages\/example.com\/isbn\/#ISBN" class="cue-def">isbnmod\.#ISBN<\/a>/,
	)
	assert.match(html, /<ul><li><strong>required<\/strong> <code>title<\/code><\/li>/)
	assert.match(html, /<li>optional <em>subtitle<\/em><\/li><\/ul>/)
})

test('unknown code spans stay code', () => {
	const html = renderDocHtml('Uses `title` and `#Missing`.', catalog, library)
	assert.match(html, /<code>title<\/code>/)
	assert.match(html, /<code>#Missing<\/code>/)
	assert.equal(html.includes('cue-def'), false)
})

test('renderDocHtml escapes HTML and drops javascript urls', () => {
	const html = renderDocHtml(
		'See <script>alert(1)</script> and [x](javascript:alert(1)) and [ok](https://example.com).',
		catalog,
		library,
	)
	assert.equal(html.includes('<script>'), false)
	assert.match(html, /&lt;script&gt;/)
	assert.equal(html.includes('javascript:'), false)
	assert.match(html, /<a href="https:\/\/example.com">ok<\/a>/)
})

test('renderDocInline has no paragraphs', () => {
	const html = renderDocInline('Display **name**.', catalog, library)
	assert.equal(html.includes('<p>'), false)
	assert.equal(html, 'Display <strong>name</strong>.')
})

test('safeDocHref allows http(s), mailto, paths, fragments', () => {
	assert.equal(safeDocHref('https://example.com/a'), 'https://example.com/a')
	assert.equal(safeDocHref('/schema/salotz.info/cuedoc/'), '/schema/salotz.info/cuedoc/')
	assert.equal(safeDocHref('#Author'), '#Author')
	assert.equal(safeDocHref('mailto:a@b.c'), 'mailto:a@b.c')
	assert.equal(safeDocHref('javascript:alert(1)'), undefined)
	assert.equal(safeDocHref('data:text/html,x'), undefined)
})

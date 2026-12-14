import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
	API_VERSION,
	KIND_CATALOG,
	compactCueType,
	fieldLeafKind,
	fieldMapKind,
	findDefinitionRefs,
	linkifyCueParts,
	resolveDefinitionRef,
	splitDocBlocks,
	type Catalog,
	type Package,
} from './catalog.ts'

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
		{ name: '#Language', kind: 'string', cue: '' },
		{ name: '#LanguageNames', kind: 'list', cue: '' },
	],
}

const catalog: Catalog = {
	apiVersion: API_VERSION,
	kind: KIND_CATALOG,
	packages: [isbn, library],
}

test('finds local and qualified definition names', () => {
	const refs = findDefinitionRefs('#ISBN10 | #ISBN13')
	assert.deepEqual(
		refs.map((r) => r.text),
		['#ISBN10', '#ISBN13'],
	)
	const qualified = findDefinitionRefs('isbn:     isbnmod.#ISBN')
	assert.equal(qualified.length, 1)
	assert.equal(qualified[0]?.alias, 'isbnmod')
	assert.equal(qualified[0]?.name, '#ISBN')
	assert.equal(qualified[0]?.text, 'isbnmod.#ISBN')
})

test('does not treat #Patron.id as a single name', () => {
	const refs = findDefinitionRefs('patron: #Patron.id')
	assert.equal(refs.length, 1)
	assert.equal(refs[0]?.name, '#Patron')
})

test('skips names inside strings', () => {
	const refs = findDefinitionRefs('#ISBN10 & "0306406152"')
	assert.deepEqual(
		refs.map((r) => r.text),
		['#ISBN10'],
	)
	assert.equal(findDefinitionRefs('msg: "#ISBN10"').length, 0)
})

test('resolves same-package and imported aliases', () => {
	const local = resolveDefinitionRef(catalog, isbn, { name: '#ISBN10' })
	assert.deepEqual(local, { importPath: 'example.com/isbn', name: '#ISBN10' })
	const cross = resolveDefinitionRef(catalog, library, { alias: 'isbnmod', name: '#ISBN' })
	assert.deepEqual(cross, { importPath: 'example.com/isbn', name: '#ISBN' })
	assert.equal(resolveDefinitionRef(catalog, library, { name: '#ISBN' }), undefined)
})

test('fieldLeafKind only for scalar definition aliases', () => {
	assert.equal(fieldLeafKind({ name: 'isbn', kind: 'string', cue: 'isbnmod.#ISBN' }), 'string')
	assert.equal(fieldLeafKind({ name: 'language', kind: 'string', cue: '#Language' }), 'string')
	assert.equal(fieldLeafKind({ name: 'authors', kind: 'list', cue: '[...#Author]' }), undefined)
	assert.equal(fieldLeafKind({ name: 'title', kind: 'string', cue: 'string' }), undefined)
	assert.equal(fieldLeafKind({ name: 'pages', kind: 'int', cue: 'int & >0' }), undefined)
	assert.equal(fieldLeafKind({ name: 'book', kind: 'struct', cue: 'lib.#Book' }), undefined)
})

test('compactCueType folds pattern-only maps', () => {
	assert.equal(compactCueType('{ [string]: _ }'), '{ [string]: _ }')
	assert.equal(
		compactCueType('{\n\t[string]: _\n}'),
		'{ [string]: _ }',
	)
	assert.equal(compactCueType('isbnmod.#ISBN'), 'isbnmod.#ISBN')
	assert.equal(fieldMapKind({ name: 'examples', kind: 'struct', cue: '{ [string]: _ }' }), 'map')
	assert.equal(fieldMapKind({ name: 'book', kind: 'struct', cue: '{\n\ttitle: string\n}' }), undefined)
	assert.equal(fieldMapKind({ name: 'isbn', kind: 'string', cue: 'isbnmod.#ISBN' }), undefined)
})

test('splitDocBlocks pulls indented CUE out of godoc comments', () => {
	const blocks = splitDocBlocks(
		[
			'Bind examples at the package root:',
			'',
			'\timport "salotz.info/cuedoc"',
			'',
			'\t_cuedoc: cuedoc.#Cuedoc & {',
			'\t\texamples: {',
			'\t\t\tten: #ISBN10 & "0306406152"',
			'\t\t}',
			'\t}',
		].join('\n'),
	)
	assert.equal(blocks.length, 2)
	assert.equal(blocks[0]?.type, 'prose')
	assert.equal(blocks[1]?.type, 'code')
	assert.ok(blocks[1] && 'text' in blocks[1] && blocks[1].text.includes('import "salotz.info/cuedoc"'))
	assert.ok(blocks[1] && 'text' in blocks[1] && !blocks[1].text.startsWith('\timport'))
})

test('linkifyCueParts wraps known names', () => {
	const parts = linkifyCueParts('authors: [...#Author]', catalog, library)
	assert.deepEqual(parts, [
		{ type: 'text', value: 'authors: [...' },
		{ type: 'link', value: '#Author', href: '/packages/example.com/library/#Author' },
		{ type: 'text', value: ']' },
	])
	const isbnParts = linkifyCueParts('isbnmod.#ISBN', catalog, library)
	assert.deepEqual(isbnParts, [
		{ type: 'link', value: 'isbnmod.#ISBN', href: '/packages/example.com/isbn/#ISBN' },
	])
})

import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
	API_VERSION,
	KIND_CATALOG,
	catalogModules,
	compactCueType,
	splitCueConstraints,
	docSummary,
	fileAnchor,
	fileLineAnchor,
	fileSections,
	fieldLeafKind,
	fieldMapKind,
	findDefinitionRefs,
	linkifyCueParts,
	moduleHref,
	moduleArchiveFiles,
	moduleArchiveName,
	moduleArchiveStem,
	modulePathBare,
	packageAnchor,
	packageRelPath,
	packagesInModule,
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

test('catalogModules uses listed modules or derives from packages', () => {
	assert.deepEqual(
		catalogModules(catalog).map((m) => m.path),
		['example.com/isbn', 'example.com/library'],
	)
	const withMods: Catalog = {
		...catalog,
		modules: [{ path: 'example.com/library', description: 'Books and loans.' }],
	}
	assert.equal(catalogModules(withMods)[0]?.description, 'Books and loans.')
	assert.equal(packagesInModule(catalog, 'example.com/library').length, 1)
	assert.equal(moduleHref('example.com/library'), '/modules/example.com/library/')
	assert.equal(modulePathBare('salotz.info/cuedoc@v0'), 'salotz.info/cuedoc')
	assert.equal(moduleArchiveStem('example.com/isbn'), 'isbn')
	assert.equal(moduleArchiveStem('salotz.info/cuedoc@v0'), 'cuedoc')
	assert.equal(moduleArchiveName('example.com/isbn'), 'isbn.zip')
	assert.deepEqual(
		moduleArchiveFiles({
			path: 'example.com/isbn',
			files: [
				{ path: 'cue.mod/module.cue', source: 'module: "example.com/isbn"\n' },
				{ path: 'isbn.cue', source: 'package isbn\n' },
			],
		}),
		[
			{ path: 'isbn/cue.mod/module.cue', source: 'module: "example.com/isbn"\n' },
			{ path: 'isbn/isbn.cue', source: 'package isbn\n' },
		],
	)
	assert.equal(packageAnchor('example.com/library/loan'), 'pkg-example-com-library-loan')
	assert.equal(
		packageRelPath({
			importPath: 'example.com/library/loan',
			module: 'example.com/library',
			name: 'loan',
		}),
		'loan',
	)
	assert.equal(packageRelPath(isbn), 'isbn')
	assert.equal(
		docSummary('Definition of ISBN numbers.\n\nDigit strings only.'),
		'Definition of ISBN numbers.',
	)
	assert.equal(docSummary('  \n  First line.\nMore.'), 'First line.')
	assert.equal(docSummary(''), '')
})

test('fileSections groups definitions under catalog files', () => {
	const pkg: Package = {
		importPath: 'example.com/isbn',
		module: 'example.com/isbn',
		name: 'isbn',
		files: [{ path: 'isbn10.cue', doc: 'Ten-digit ISBN identifiers.', source: 'package isbn\n' }],
		definitions: [
			{ name: '#ISBN10', kind: 'string', cue: '', file: 'isbn10.cue' },
			{ name: '#ISBN', kind: 'string', cue: '', file: 'isbn.cue' },
		],
	}
	const sections = fileSections(pkg)
	assert.equal(sections[0]?.path, 'isbn10.cue')
	assert.equal(sections[0]?.definitions[0]?.name, '#ISBN10')
	assert.equal(sections[0]?.source, 'package isbn\n')
	assert.equal(sections[1]?.path, 'isbn.cue')
	assert.equal(fileAnchor('isbn10.cue'), 'file-isbn10-cue')
	assert.equal(fileLineAnchor('isbn10.cue', 12), 'file-isbn10-cue-L12')
	assert.equal(fileLineAnchor('isbn10.cue'), 'file-isbn10-cue-source')
	assert.equal(fileLineAnchor('isbn10.cue', 0), 'file-isbn10-cue-source')
})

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

test('splitCueConstraints pulls bounds off a conjunction', () => {
	assert.deepEqual(splitCueConstraints('int & >=1000 & <=2100'), {
		type: 'int',
		constraints: '>=1000 & <=2100',
	})
	assert.deepEqual(splitCueConstraints('int & >0'), { type: 'int', constraints: '>0' })
	assert.deepEqual(splitCueConstraints('string & =~"^[a-z0-9-]+$"'), {
		type: 'string',
		constraints: '=~"^[a-z0-9-]+$"',
	})
	assert.deepEqual(splitCueConstraints('isbnmod.#ISBN'), { type: 'isbnmod.#ISBN' })
	assert.deepEqual(splitCueConstraints('#ISBN10 & "0306406152"'), { type: '#ISBN10 & "0306406152"' })
	assert.deepEqual(splitCueConstraints('(int | float) & >0'), {
		type: '(int | float)',
		constraints: '>0',
	})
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

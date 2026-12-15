import assert from 'node:assert/strict'
import { test } from 'node:test'

import { zipStore } from './zip.ts'

const decoder = new TextDecoder()

function u32(bytes: Uint8Array, i: number): number {
	return bytes[i]! | (bytes[i + 1]! << 8) | (bytes[i + 2]! << 16) | (bytes[i + 3]! << 24)
}

function u16(bytes: Uint8Array, i: number): number {
	return bytes[i]! | (bytes[i + 1]! << 8)
}

test('zipStore writes STORED members with EOCD', () => {
	const src = 'package isbn\n'
	const zip = zipStore([{ path: 'isbn/isbn.cue', data: src }])
	assert.equal(u32(zip, 0), 0x04034b50)
	const nameLen = u16(zip, 26)
	const name = decoder.decode(zip.slice(30, 30 + nameLen))
	assert.equal(name, 'isbn/isbn.cue')
	const data = decoder.decode(zip.slice(30 + nameLen, 30 + nameLen + src.length))
	assert.equal(data, src)
	assert.equal(u32(zip, zip.length - 22), 0x06054b50)
	assert.equal(u16(zip, zip.length - 14), 1)
})

test('zipStore skips empty paths', () => {
	const zip = zipStore([
		{ path: '', data: 'nope' },
		{ path: 'keep.cue', data: 'ok' },
	])
	assert.equal(u16(zip, zip.length - 14), 1)
	assert.ok(decoder.decode(zip).includes('keep.cue'))
	assert.ok(!decoder.decode(zip).includes('nope'))
})

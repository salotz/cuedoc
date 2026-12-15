/** Uncompressed ZIP (STORE). Enough for a CUE module download. */

const CRC_TABLE = new Uint32Array(256)
for (let n = 0; n < 256; n++) {
	let c = n
	for (let k = 0; k < 8; k++) {
		c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
	}
	CRC_TABLE[n] = c >>> 0
}

function crc32(data: Uint8Array): number {
	let c = 0xffffffff
	for (let i = 0; i < data.length; i++) {
		c = CRC_TABLE[(c ^ data[i]!) & 0xff]! ^ (c >>> 8)
	}
	return (c ^ 0xffffffff) >>> 0
}

class Buf {
	private parts: Uint8Array[] = []
	length = 0

	write(data: Uint8Array) {
		this.parts.push(data)
		this.length += data.length
	}

	u16(n: number) {
		this.write(Uint8Array.of(n & 0xff, (n >>> 8) & 0xff))
	}

	u32(n: number) {
		this.write(
			Uint8Array.of(n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff),
		)
	}

	concat(): Uint8Array {
		const out = new Uint8Array(this.length)
		let o = 0
		for (const p of this.parts) {
			out.set(p, o)
			o += p.length
		}
		return out
	}
}

const encoder = new TextEncoder()

export type ZipMember = {
	path: string
	data: string | Uint8Array
}

/** Build a `.zip` with stored (uncompressed) members. Paths use `/`. */
export function zipStore(files: ZipMember[]): Uint8Array {
	const local = new Buf()
	const central = new Buf()
	let count = 0
	for (const file of files) {
		const name = file.path.replace(/\\/g, '/').replace(/^\/+/, '')
		if (!name || name.endsWith('/')) {
			continue
		}
		const data = typeof file.data === 'string' ? encoder.encode(file.data) : file.data
		const nameBytes = encoder.encode(name)
		const crc = crc32(data)
		const offset = local.length
		local.u32(0x04034b50)
		local.u16(20)
		local.u16(1 << 11)
		local.u16(0)
		local.u16(0)
		local.u16(0)
		local.u32(crc)
		local.u32(data.length)
		local.u32(data.length)
		local.u16(nameBytes.length)
		local.u16(0)
		local.write(nameBytes)
		local.write(data)

		central.u32(0x02014b50)
		central.u16(20)
		central.u16(20)
		central.u16(1 << 11)
		central.u16(0)
		central.u16(0)
		central.u16(0)
		central.u32(crc)
		central.u32(data.length)
		central.u32(data.length)
		central.u16(nameBytes.length)
		central.u16(0)
		central.u16(0)
		central.u16(0)
		central.u16(0)
		central.u32(0)
		central.u32(offset)
		central.write(nameBytes)
		count++
	}
	const cdOffset = local.length
	const cdSize = central.length
	local.write(central.concat())
	local.u32(0x06054b50)
	local.u16(0)
	local.u16(0)
	local.u16(count)
	local.u16(count)
	local.u32(cdSize)
	local.u32(cdOffset)
	local.u16(0)
	return local.concat()
}

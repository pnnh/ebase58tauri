/** Max file size for in-browser encoding (avoid freezing the tab). */
export const CODEC_MAX_FILE_BYTES = 2 * 1024 * 1024

const HEX_PAIR = /^[0-9a-fA-F]{2}$/

export function parseHexInput(s: string): Uint8Array {
    const cleaned = s.replace(/\s+/g, '').replace(/^0x/i, '')
    if (cleaned.length === 0) {
        return new Uint8Array(0)
    }
    if (cleaned.length % 2 !== 0) {
        throw new Error('odd_hex_length')
    }
    const out = new Uint8Array(cleaned.length / 2)
    for (let i = 0; i < out.length; i++) {
        const pair = cleaned.slice(i * 2, i * 2 + 2)
        if (!HEX_PAIR.test(pair)) {
            throw new Error('invalid_hex_char')
        }
        out[i] = parseInt(pair, 16)
    }
    return out
}

export function bytesToUtf8Strict(bytes: Uint8Array): string {
    const dec = new TextDecoder('utf-8', {fatal: true})
    return dec.decode(bytes)
}

export function isValidUtf8(bytes: Uint8Array): boolean {
    try {
        bytesToUtf8Strict(bytes)
        return true
    } catch {
        return false
    }
}

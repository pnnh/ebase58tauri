import {
    base32,
    base32crockford,
    base32hex,
    base32hexnopad,
    base32nopad,
} from '@scure/base'
import type {BytesCoder} from '@scure/base'

const coders: Record<string, BytesCoder> = {
    default: base32,
    nopad: base32nopad,
    hex: base32hex,
    hexnopad: base32hexnopad,
    crockford: base32crockford,
}

export function getBase32Coder(flavor: string): BytesCoder {
    return coders[flavor] ?? base32
}

export function encodeBytesBase32(bytes: Uint8Array, flavor: string): string {
    return getBase32Coder(flavor).encode(bytes)
}

export function decodeToBytesBase32(data: string, flavor: string): Uint8Array {
    return getBase32Coder(flavor).decode(data)
}

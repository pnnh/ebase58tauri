import {base16, hex} from '@scure/base'
import type {BytesCoder} from '@scure/base'

const coders: Record<string, BytesCoder> = {
    hex,
    base16,
}

export function getHexCoder(flavor: string): BytesCoder {
    return coders[flavor] ?? hex
}

export function encodeBytesHex(bytes: Uint8Array, flavor: string): string {
    return getHexCoder(flavor).encode(bytes)
}

export function decodeToBytesHex(data: string, flavor: string): Uint8Array {
    return getHexCoder(flavor).decode(data)
}

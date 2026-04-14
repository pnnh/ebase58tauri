import {base64, base64nopad, base64url, base64urlnopad} from '@scure/base'
import type {BytesCoder} from '@scure/base'

const coders: Record<string, BytesCoder> = {
    default: base64,
    nopad: base64nopad,
    url: base64url,
    urlnopad: base64urlnopad,
}

export function getBase64Coder(flavor: string): BytesCoder {
    return coders[flavor] ?? base64
}

export function encodeBytesBase64(bytes: Uint8Array, flavor: string): string {
    return getBase64Coder(flavor).encode(bytes)
}

export function decodeToBytesBase64(data: string, flavor: string): Uint8Array {
    return getBase64Coder(flavor).decode(data)
}

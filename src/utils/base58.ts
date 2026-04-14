import {base58xrp, base58, base58flickr, base58xmr, createBase58check} from '@scure/base'
import {sha256} from '@noble/hashes/sha2.js'

function getCoder(flavor: string) {
    switch (flavor) {
        case 'xrp':
            return base58xrp
        case 'xmr':
            return base58xmr
        case 'flickr':
            return base58flickr
        case 'check':
            return createBase58check(sha256)
        default:
            return base58
    }
}

export function bytesToBase58(data: Uint8Array, flavor: string): string {
    try {
        return getCoder(flavor).encode(data)
    } catch (e) {
        throw new Error(`bytesToBase58 encode error: ${e}`)
    }
}

export function base58ToBytes(data: string, flavor: string): Uint8Array {
    try {
        return getCoder(flavor).decode(data)
    } catch (e) {
        throw new Error(`base58ToBytes decode error: ${e}`)
    }
}

export function stringToBase58(data: string, flavor: string): string {
    const enc = new TextEncoder()
    return bytesToBase58(enc.encode(data), flavor)
}

export function base58ToString(data: string, flavor: string): string {
    const decoded = base58ToBytes(data, flavor)
    const dec = new TextDecoder()
    return dec.decode(decoded)
}

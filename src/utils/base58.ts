import {base58xrp, base58, base58flickr, base58xmr, createBase58check} from '@scure/base';
import {sha256} from "@noble/hashes/sha2.js";

export function stringToBase58(data: string, flavor: string): string {
    try {
        const enc = new TextEncoder()
        const dataBytes = enc.encode(data)
        switch (flavor) {
            case 'xrp':
                return base58xrp.encode(dataBytes)
            case 'xmr':
                return base58xmr.encode(dataBytes)
            case 'flickr':
                return base58flickr.encode(dataBytes)
            case 'check':
                const coder = createBase58check(sha256)
                return coder.encode(dataBytes)
        }
        return base58.encode(dataBytes)
    } catch (e) {
        throw new Error(`stringToBase58 encode error: ${data} : ${e}`);
    }
}

export function base58ToString(data: string, flavor: string): string {
    try {
        let decoded: Uint8Array
        switch (flavor) {
            case 'xrp':
                decoded = base58xrp.decode(data)
                break
            case 'xmr':
                decoded = base58xmr.decode(data)
                break
            case 'flickr':
                decoded = base58flickr.decode(data)
                break
            case 'check':
                const coder = createBase58check(sha256)
                decoded = coder.decode(data)
                break
            default:
                decoded = base58.decode(data)
        }
        const dec = new TextDecoder()
        return dec.decode(decoded)
    } catch (e) {
        throw new Error(`base58ToString decode error: ${data} : ${e}`);
    }
}

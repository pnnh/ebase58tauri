import type {CodecInputMode, CodecOutputMode} from '@/utils/codecTypes.ts'

export const CODEC_HISTORY_PREFIX = 'basex:codecHistory:v1:'
export const CODEC_HISTORY_MAX = 50

export type CodecHistoryOp = 'encode' | 'decode'

export interface CodecHistoryEntry {
    id: string
    ts: number
    op: CodecHistoryOp
    flavorLabel: string
    flavorValue: string
    inputMode?: CodecInputMode
    outputMode?: CodecOutputMode
    fileName?: string | null
    result: string
}

function key(storageKey: string): string {
    return `${CODEC_HISTORY_PREFIX}${storageKey}`
}

export function loadCodecHistory(storageKey: string): CodecHistoryEntry[] {
    try {
        const raw = localStorage.getItem(key(storageKey))
        if (!raw) {
            return []
        }
        const parsed = JSON.parse(raw) as unknown
        if (!Array.isArray(parsed)) {
            return []
        }
        return parsed.filter(
            (x): x is CodecHistoryEntry =>
                typeof x === 'object' &&
                x !== null &&
                typeof (x as CodecHistoryEntry).id === 'string' &&
                typeof (x as CodecHistoryEntry).result === 'string',
        )
    } catch {
        return []
    }
}

export function saveCodecHistory(storageKey: string, entries: CodecHistoryEntry[]): void {
    try {
        localStorage.setItem(key(storageKey), JSON.stringify(entries))
    } catch {
        /* ignore quota */
    }
}

export function clearCodecHistory(storageKey: string): void {
    try {
        localStorage.removeItem(key(storageKey))
    } catch {
        /* ignore */
    }
}

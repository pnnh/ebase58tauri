'use client'

import {useCallback, useEffect, useRef, useState} from 'react'
import styles from './codecTool.module.scss'
import {localText} from '@/utils/language.ts'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'
import {Button, FormControlLabel, IconButton, Radio, RadioGroup, Tooltip} from '@mui/material'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import {copyToClipboard} from '@/utils/clipboard.ts'
import {css} from '@emotion/css'
import {
    CODEC_MAX_FILE_BYTES,
    bytesToUtf8Strict,
    parseHexInput,
} from '@/utils/codecBytes.ts'
import {encodeBytesHex} from '@/utils/codecHex.ts'
import type {CodecInputMode, CodecOutputMode} from '@/utils/codecTypes.ts'
import {
    clearCodecHistory,
    CODEC_HISTORY_MAX,
    loadCodecHistory,
    saveCodecHistory,
    type CodecHistoryEntry,
} from '@/utils/codecHistory.ts'

export type {CodecInputMode, CodecOutputMode} from '@/utils/codecTypes.ts'

const HISTORY_PREVIEW_LEN = 120

const resultActionContainer = css({
    margin: '1rem 0 1rem 1rem',
    display: 'flex',
    flexDirection: 'row',
    gap: '0.5rem',
})
const resultTipsStyle = css({
    fontSize: '0.9rem',
    color: '#888',
})
const resultTextStyle = css({
    minHeight: '12rem',
    maxHeight: '22rem',
    borderRadius: '4px',
    padding: '1rem',
    fontSize: '1rem',
    width: 'calc(100% - 4rem)',
    border: '1px solid #ccc',
    overflowY: 'auto',
    wordBreak: 'break-all',
    whiteSpace: 'pre-wrap',
})

export interface CodecFlavorOption {
    value: string
    label: string
}

export interface CodecToolProps {
    title: string
    description?: string
    flavors: CodecFlavorOption[]
    defaultFlavor?: string
    encode: (bytes: Uint8Array, flavor: string) => string
    decode: (encoded: string, flavor: string) => Uint8Array
    /** When false, hide input/output mode controls (text-only). Default true. */
    showIoModes?: boolean
    /** localStorage namespace for this tool (e.g. base64, base58). */
    historyStorageKey: string
    /** Show "decode to image" button (used by Base64 page). */
    showDecodeImageButton?: boolean
}

function detectImageMime(bytes: Uint8Array): string | null {
    if (bytes.length < 4) {
        return null
    }
    if (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
    ) {
        return 'image/png'
    }
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
        return 'image/jpeg'
    }
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
        return 'image/gif'
    }
    if (
        bytes.length >= 12 &&
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
    ) {
        return 'image/webp'
    }
    if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
        return 'image/bmp'
    }
    return null
}

function sourceBytesForEncode(
    sourceText: string,
    inputMode: CodecInputMode,
    fileBytes: Uint8Array | null,
    enc: TextEncoder,
): Uint8Array {
    if (inputMode === 'file') {
        if (!fileBytes || fileBytes.length === 0) {
            throw new Error('empty_file')
        }
        return fileBytes
    }
    if (inputMode === 'hex') {
        return parseHexInput(sourceText)
    }
    return enc.encode(sourceText)
}

function outputStringFromBytes(bytes: Uint8Array, outputMode: CodecOutputMode): string {
    if (outputMode === 'hex') {
        return encodeBytesHex(bytes, 'hex')
    }
    return bytesToUtf8Strict(bytes)
}

function formatHistoryMeta(
    entry: CodecHistoryEntry,
    lang: string,
    showIoModes: boolean,
): string {
    const opLabel =
        entry.op === 'encode' ? localText(lang, 'EncodeButton') : localText(lang, 'DecodeButton')
    const parts: string[] = [opLabel, entry.flavorLabel]
    if (showIoModes && entry.op === 'encode' && entry.inputMode) {
        const im =
            entry.inputMode === 'text'
                ? localText(lang, 'InputModeText')
                : entry.inputMode === 'hex'
                  ? localText(lang, 'InputModeHex')
                  : localText(lang, 'InputModeFile')
        parts.push(im)
        if (entry.inputMode === 'file' && entry.fileName) {
            parts.push(entry.fileName)
        }
    }
    if (showIoModes && entry.op === 'decode' && entry.outputMode) {
        const om =
            entry.outputMode === 'text'
                ? localText(lang, 'OutputModeText')
                : localText(lang, 'OutputModeHex')
        parts.push(om)
    }
    return parts.join(' · ')
}

export function CodecTool({
    title,
    description,
    flavors,
    defaultFlavor,
    encode,
    decode,
    showIoModes = true,
    historyStorageKey,
    showDecodeImageButton = false,
}: CodecToolProps) {
    const [sourceText, setSourceText] = useState('')
    const [resultText, setResultText] = useState('')
    const [resultView, setResultView] = useState<'text' | 'image'>('text')
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('')
    const [error, setError] = useState('')
    const [open, setOpen] = useState(false)
    const [message, setMessage] = useState<string>('')
    const [flavor, setFlavor] = useState(defaultFlavor ?? flavors[0]?.value ?? '')
    const [inputMode, setInputMode] = useState<CodecInputMode>('text')
    const [outputMode, setOutputMode] = useState<CodecOutputMode>('text')
    const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null)
    const [fileName, setFileName] = useState<string>('')
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [globalLang] = useAtom(globalLanguageAtom)
    const lang = globalLang
    const enc = new TextEncoder()

    const [history, setHistory] = useState<CodecHistoryEntry[]>(() =>
        loadCodecHistory(historyStorageKey),
    )
    const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set())

    useEffect(() => {
        return () => {
            if (imagePreviewUrl) {
                URL.revokeObjectURL(imagePreviewUrl)
            }
        }
    }, [imagePreviewUrl])

    const flavorLabelFor = useCallback(
        (value: string) => flavors.find(f => f.value === value)?.label ?? value,
        [flavors],
    )

    const pushHistory = useCallback(
        (partial: Omit<CodecHistoryEntry, 'id' | 'ts'>) => {
            const entry: CodecHistoryEntry = {
                ...partial,
                id: crypto.randomUUID(),
                ts: Date.now(),
            }
            setHistory(prev => {
                const next = [entry, ...prev].slice(0, CODEC_HISTORY_MAX)
                saveCodecHistory(historyStorageKey, next)
                return next
            })
        },
        [historyStorageKey],
    )

    const clearAllHistory = useCallback(() => {
        clearCodecHistory(historyStorageKey)
        setHistory([])
        setExpandedIds(new Set())
    }, [historyStorageKey])

    const toggleExpand = useCallback((id: string) => {
        setExpandedIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) {
                next.delete(id)
            } else {
                next.add(id)
            }
            return next
        })
    }, [])

    const handleTooltipClose = () => {
        setOpen(false)
    }

    const mapError = (code: string): string => {
        const keys: Record<string, 'ErrorOddHexLength' | 'ErrorInvalidHex' | 'ErrorEmptyFile'> = {
            odd_hex_length: 'ErrorOddHexLength',
            invalid_hex_char: 'ErrorInvalidHex',
            empty_file: 'ErrorEmptyFile',
            empty_file_read: 'ErrorEmptyFile',
            empty_file_bytes: 'ErrorEmptyFile',
        }
        const k = keys[code]
        if (k) {
            return localText(lang, k)
        }
        return localText(lang, 'ConvertFailed')
    }

    const runEncode = () => {
        if (!sourceText.trim() && inputMode !== 'file') {
            setError(localText(lang, 'InputPlaceholder'))
            return
        }
        if (inputMode === 'file' && (!fileBytes || fileBytes.length === 0)) {
            setError(localText(lang, 'ErrorEmptyFile'))
            return
        }
        try {
            setError('')
            const bytes = sourceBytesForEncode(sourceText, inputMode, fileBytes, enc)
            if (bytes.length === 0 && inputMode !== 'file') {
                setError(localText(lang, 'InputPlaceholder'))
                return
            }
            const res = encode(bytes, flavor)
            setResultText(res)
            setResultView('text')
            pushHistory({
                op: 'encode',
                flavorLabel: flavorLabelFor(flavor),
                flavorValue: flavor,
                inputMode: showIoModes ? inputMode : undefined,
                fileName: inputMode === 'file' ? fileName || null : undefined,
                result: res,
            })
        } catch (e) {
            const msg = e instanceof Error ? e.message : ''
            if (msg === 'odd_hex_length' || msg === 'invalid_hex_char') {
                setError(mapError(msg))
            } else {
                setError(localText(lang, 'ConvertFailed'))
            }
        }
    }

    const runDecode = () => {
        if (!sourceText.trim()) {
            setError(localText(lang, 'InputPlaceholder'))
            return
        }
        try {
            setError('')
            const bytes = decode(sourceText.trim(), flavor)
            try {
                const out = outputStringFromBytes(bytes, outputMode)
                setResultText(out)
                setResultView('text')
                pushHistory({
                    op: 'decode',
                    flavorLabel: flavorLabelFor(flavor),
                    flavorValue: flavor,
                    outputMode: showIoModes ? outputMode : undefined,
                    result: out,
                })
            } catch {
                setError(localText(lang, 'ErrorInvalidUtf8Output'))
            }
        } catch {
            setError(localText(lang, 'InvalidCodedString'))
        }
    }

    const decodeAsImage = () => {
        if (!sourceText.trim()) {
            setError(localText(lang, 'InputPlaceholder'))
            return
        }
        try {
            setError('')
            const bytes = decode(sourceText.trim(), flavor)
            const mime = detectImageMime(bytes)
            if (!mime) {
                setError(localText(lang, 'ErrorUnsupportedImageFormat'))
                return
            }
            const safeBytes = Uint8Array.from(bytes)
            const blob = new Blob([safeBytes], {type: mime})
            const imageUrl = URL.createObjectURL(blob)
            if (imagePreviewUrl) {
                URL.revokeObjectURL(imagePreviewUrl)
            }
            setImagePreviewUrl(imageUrl)
            setResultView('image')
        } catch {
            setError(localText(lang, 'ErrorImageDecodeFailed'))
        }
    }

    const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) {
            return
        }
        if (file.size > CODEC_MAX_FILE_BYTES) {
            setError(localText(lang, 'ErrorFileTooLarge'))
            return
        }
        const reader = new FileReader()
        reader.onload = () => {
            const buf = reader.result
            if (buf instanceof ArrayBuffer) {
                setFileBytes(new Uint8Array(buf))
                setFileName(file.name)
                setError('')
            }
        }
        reader.onerror = () => {
            setError(localText(lang, 'ErrorFileRead'))
        }
        reader.readAsArrayBuffer(file)
    }

    const maxLen = inputMode === 'hex' ? 65536 : 4096

    return (
        <div className={styles.codecTool}>
            <h1 className={styles.productTitle}>{title}</h1>
            {description ? <p className={styles.description}>{description}</p> : null}
            <div className={styles.textContainer}>
                <textarea
                    name="codec-source"
                    value={sourceText}
                    onChange={event => setSourceText(event.target.value)}
                    maxLength={maxLen}
                    disabled={inputMode === 'file'}
                    placeholder={
                        inputMode === 'hex'
                            ? localText(lang, 'InputPlaceholderHex')
                            : localText(lang, 'InputPlaceholder')
                    }
                />
            </div>
            {showIoModes ? (
                <>
                    <div className={styles.modeRow}>
                        <span className={styles.modeLabel}>{localText(lang, 'InputModeLabel')}</span>
                        <RadioGroup
                            row
                            value={inputMode}
                            onChange={e => {
                                const v = e.target.value as CodecInputMode
                                setInputMode(v)
                                if (v !== 'file') {
                                    setFileBytes(null)
                                    setFileName('')
                                }
                            }}
                            name="codec-input-mode"
                        >
                            <FormControlLabel
                                value="text"
                                control={<Radio size="small" />}
                                label={localText(lang, 'InputModeText')}
                            />
                            <FormControlLabel
                                value="hex"
                                control={<Radio size="small" />}
                                label={localText(lang, 'InputModeHex')}
                            />
                            <FormControlLabel
                                value="file"
                                control={<Radio size="small" />}
                                label={localText(lang, 'InputModeFile')}
                            />
                        </RadioGroup>
                    </div>
                    {inputMode === 'file' ? (
                        <div className={styles.fileRow}>
                            <input ref={fileInputRef} type="file" hidden onChange={onPickFile} />
                            <Button
                                variant="outlined"
                                size="small"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {localText(lang, 'ChooseFileButton')}
                            </Button>
                            <span>
                                {fileName
                                    ? `${fileName} (${fileBytes?.length ?? 0} B)`
                                    : localText(lang, 'NoFileChosen')}
                            </span>
                        </div>
                    ) : null}
                    <div className={styles.modeRow}>
                        <span className={styles.modeLabel}>{localText(lang, 'OutputModeLabel')}</span>
                        <RadioGroup
                            row
                            value={outputMode}
                            onChange={e => setOutputMode(e.target.value as CodecOutputMode)}
                            name="codec-output-mode"
                        >
                            <FormControlLabel
                                value="text"
                                control={<Radio size="small" />}
                                label={localText(lang, 'OutputModeText')}
                            />
                            <FormControlLabel
                                value="hex"
                                control={<Radio size="small" />}
                                label={localText(lang, 'OutputModeHex')}
                            />
                        </RadioGroup>
                    </div>
                </>
            ) : null}
            <div className={styles.flavorContainer}>
                <RadioGroup
                    row
                    value={flavor}
                    onChange={e => setFlavor(e.target.value)}
                    name="codec-flavor-group"
                >
                    {flavors.map(f => (
                        <FormControlLabel
                            key={f.value}
                            value={f.value}
                            control={<Radio size="small" />}
                            label={f.label}
                        />
                    ))}
                </RadioGroup>
            </div>
            <div className={styles.actionContainer}>
                <Button variant="contained" size="small" onClick={runEncode}>
                    {localText(lang, 'EncodeButton')}
                </Button>
                <Button variant="contained" size="small" onClick={runDecode}>
                    {localText(lang, 'DecodeButton')}
                </Button>
                {showDecodeImageButton ? (
                    <Button variant="contained" size="small" onClick={decodeAsImage}>
                        {localText(lang, 'DecodeToImageButton')}
                    </Button>
                ) : null}
                <Button
                    variant="contained"
                    size="small"
                    onClick={() => {
                        setSourceText('')
                        setResultText('')
                        setResultView('text')
                        if (imagePreviewUrl) {
                            URL.revokeObjectURL(imagePreviewUrl)
                        }
                        setImagePreviewUrl('')
                        setFileBytes(null)
                        setFileName('')
                        setError('')
                    }}
                >
                    {localText(lang, 'ClearButton')}
                </Button>
                <Tooltip title={localText(lang, 'SwapInputOutput')}>
                    <span>
                        <IconButton
                            size="small"
                            color="primary"
                            aria-label={localText(lang, 'SwapInputOutput')}
                            disabled={showDecodeImageButton && resultView === 'image'}
                            onClick={() => {
                                const prevIn = sourceText
                                const prevOut = resultText
                                setSourceText(prevOut)
                                setResultText(prevIn)
                                setError('')
                            }}
                        >
                            <SwapHorizIcon fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>
            </div>
            <div className={styles.errorContainer}>{error ? <div>{error}</div> : null}</div>
            {showDecodeImageButton ? (
                <div className={styles.resultTabs}>
                    <button
                        type="button"
                        className={
                            resultView === 'text'
                                ? `${styles.resultTab} ${styles.resultTabActive}`
                                : styles.resultTab
                        }
                        onClick={() => setResultView('text')}
                    >
                        {localText(lang, 'ResultTabText')}
                    </button>
                    <button
                        type="button"
                        className={
                            resultView === 'image'
                                ? `${styles.resultTab} ${styles.resultTabActive}`
                                : styles.resultTab
                        }
                        onClick={() => setResultView('image')}
                    >
                        {localText(lang, 'ResultTabImage')}
                    </button>
                </div>
            ) : null}
            <div className={styles.resultContainer}>
                {showDecodeImageButton && resultView === 'image' ? (
                    <div className={styles.imagePreviewBox}>
                        {imagePreviewUrl ? (
                            <img src={imagePreviewUrl} alt={localText(lang, 'ResultTabImage')} />
                        ) : (
                            <div className={resultTipsStyle}>{localText(lang, 'ImagePreviewPlaceholder')}</div>
                        )}
                    </div>
                ) : (
                    <div className={resultTextStyle}>
                        {resultText || (
                            <div className={resultTipsStyle}>{localText(lang, 'ResultPlaceholder')}</div>
                        )}
                    </div>
                )}
            </div>
            <div className={resultActionContainer}>
                <Tooltip
                    title={message}
                    placement="right"
                    onClose={handleTooltipClose}
                    open={open}
                    disableFocusListener
                    disableHoverListener
                    disableTouchListener
                    arrow
                    slotProps={{
                        popper: {
                            modifiers: [
                                {
                                    name: 'offset',
                                    options: {
                                        offset: [0, -8],
                                    },
                                },
                            ],
                        },
                    }}
                >
                    <Button
                        variant="contained"
                        size="small"
                        onClick={() => {
                            if (!resultText) {
                                return
                            }
                            copyToClipboard(resultText)
                                .then(() => {
                                    setMessage(localText(lang, 'CopySuccess'))
                                })
                                .catch(() => {
                                    setMessage(localText(lang, 'CopyFailed'))
                                })
                            setOpen(true)
                            setTimeout(() => {
                                setOpen(false)
                            }, 3000)
                        }}
                    >
                        {localText(lang, 'CopyButton')}
                    </Button>
                </Tooltip>
            </div>

            <section className={styles.historySection} aria-label={localText(lang, 'HistorySectionTitle')}>
                <div className={styles.historyHeader}>
                    <h2 className={styles.historyTitle}>{localText(lang, 'HistorySectionTitle')}</h2>
                    <Button
                        variant="outlined"
                        size="small"
                        disabled={history.length === 0}
                        onClick={clearAllHistory}
                    >
                        {localText(lang, 'HistoryClearAll')}
                    </Button>
                </div>
                {history.length === 0 ? (
                    <p className={styles.historyEmpty}>{localText(lang, 'HistoryEmpty')}</p>
                ) : (
                    <ul className={styles.historyList}>
                        {history.map(entry => {
                            const expanded = expandedIds.has(entry.id)
                            const long = entry.result.length > HISTORY_PREVIEW_LEN
                            const shown =
                                expanded || !long
                                    ? entry.result
                                    : `${entry.result.slice(0, HISTORY_PREVIEW_LEN)}…`
                            return (
                                <li key={entry.id} className={styles.historyItem}>
                                    <div className={styles.historyRow}>
                                        <div className={styles.historyMain}>
                                            <div className={styles.historyMeta}>
                                                {formatHistoryMeta(entry, lang, showIoModes)}
                                            </div>
                                            <div
                                                className={
                                                    long
                                                        ? styles.historyBodyExpandable
                                                        : styles.historyBodyStatic
                                                }
                                                onClick={long ? () => toggleExpand(entry.id) : undefined}
                                                onKeyDown={
                                                    long
                                                        ? e => {
                                                              if (e.key === 'Enter' || e.key === ' ') {
                                                                  e.preventDefault()
                                                                  toggleExpand(entry.id)
                                                              }
                                                          }
                                                        : undefined
                                                }
                                                role={long ? 'button' : undefined}
                                                tabIndex={long ? 0 : undefined}
                                            >
                                                <span className={styles.historyBodyText}>{shown}</span>
                                                {long && !expanded ? (
                                                    <span className={styles.historyExpandHint}>
                                                        {localText(lang, 'HistoryClickExpand')}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                        <Tooltip title={localText(lang, 'CopyButton')}>
                                            <IconButton
                                                size="small"
                                                aria-label={localText(lang, 'CopyButton')}
                                                onClick={e => {
                                                    e.stopPropagation()
                                                    copyToClipboard(entry.result).catch(() => {})
                                                }}
                                            >
                                                <ContentCopyIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>
        </div>
    )
}

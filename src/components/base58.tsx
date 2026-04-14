'use client'

import {CodecTool} from '@/components/CodecTool.tsx'
import {localText} from '@/utils/language.ts'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'
import {bytesToBase58, base58ToBytes} from '@/utils/base58.ts'

export function Base58Component() {
    const [globalLang] = useAtom(globalLanguageAtom)
    const lang = globalLang

    const flavors = [
        {value: 'default', label: localText(lang, 'FlavorB58Default')},
        {value: 'xrp', label: localText(lang, 'FlavorB58Xrp')},
        {value: 'xmr', label: localText(lang, 'FlavorB58Xmr')},
        {value: 'flickr', label: localText(lang, 'FlavorB58Flickr')},
        {value: 'check', label: localText(lang, 'FlavorB58Check')},
    ]

    return (
        <CodecTool
            title={localText(lang, 'ToolBase58Title')}
            description={localText(lang, 'ToolBase58Desc')}
            flavors={flavors}
            defaultFlavor="default"
            historyStorageKey="base58"
            encode={(bytes, flavor) => bytesToBase58(bytes, flavor)}
            decode={(encoded, flavor) => base58ToBytes(encoded, flavor)}
        />
    )
}

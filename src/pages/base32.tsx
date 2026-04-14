import styles from './page.module.scss'
import {ToolsLayout} from '@/layout/layout.tsx'
import {CodecTool} from '@/components/CodecTool.tsx'
import {localText} from '@/utils/language.ts'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'
import {decodeToBytesBase32, encodeBytesBase32} from '@/utils/codecBase32.ts'

export function Base32Page() {
    const [globalLang] = useAtom(globalLanguageAtom)
    const lang = globalLang

    const flavors = [
        {value: 'default', label: localText(lang, 'FlavorB32Default')},
        {value: 'nopad', label: localText(lang, 'FlavorB32Nopad')},
        {value: 'hex', label: localText(lang, 'FlavorB32Hex')},
        {value: 'hexnopad', label: localText(lang, 'FlavorB32HexNopad')},
        {value: 'crockford', label: localText(lang, 'FlavorB32Crockford')},
    ]

    return (
        <ToolsLayout>
            <div className={styles.pageWrap}>
                <CodecTool
                    title={localText(lang, 'ToolBase32Title')}
                    description={localText(lang, 'ToolBase32Desc')}
                    flavors={flavors}
                    defaultFlavor="default"
                    historyStorageKey="base32"
                    encode={(bytes, flavor) => encodeBytesBase32(bytes, flavor)}
                    decode={(encoded, flavor) => decodeToBytesBase32(encoded, flavor)}
                />
            </div>
        </ToolsLayout>
    )
}

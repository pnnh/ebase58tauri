import styles from './page.module.scss'
import {ToolsLayout} from '@/layout/layout.tsx'
import {CodecTool} from '@/components/CodecTool.tsx'
import {localText} from '@/utils/language.ts'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'
import {decodeToBytesBase64, encodeBytesBase64} from '@/utils/codecBase64.ts'

export function Base64Page() {
    const [globalLang] = useAtom(globalLanguageAtom)
    const lang = globalLang

    const flavors = [
        {value: 'default', label: localText(lang, 'FlavorB64Default')},
        {value: 'nopad', label: localText(lang, 'FlavorB64Nopad')},
        {value: 'url', label: localText(lang, 'FlavorB64Url')},
        {value: 'urlnopad', label: localText(lang, 'FlavorB64UrlNopad')},
    ]

    return (
        <ToolsLayout>
            <div className={styles.pageWrap}>
                <CodecTool
                    title={localText(lang, 'ToolBase64Title')}
                    description={localText(lang, 'ToolBase64Desc')}
                    flavors={flavors}
                    defaultFlavor="default"
                    historyStorageKey="base64"
                    showDecodeImageButton={true}
                    encode={(bytes, flavor) => encodeBytesBase64(bytes, flavor)}
                    decode={(encoded, flavor) => decodeToBytesBase64(encoded, flavor)}
                />
            </div>
        </ToolsLayout>
    )
}

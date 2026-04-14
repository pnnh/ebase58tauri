import styles from './page.module.scss'
import {ToolsLayout} from '@/layout/layout.tsx'
import {CodecTool} from '@/components/CodecTool.tsx'
import {localText} from '@/utils/language.ts'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'
import {decodeToBytesHex, encodeBytesHex} from '@/utils/codecHex.ts'

export function HexPage() {
    const [globalLang] = useAtom(globalLanguageAtom)
    const lang = globalLang

    const flavors = [
        {value: 'hex', label: localText(lang, 'FlavorHexLower')},
        {value: 'base16', label: localText(lang, 'FlavorHexBase16')},
    ]

    return (
        <ToolsLayout>
            <div className={styles.pageWrap}>
                <CodecTool
                    title={localText(lang, 'ToolHexTitle')}
                    description={localText(lang, 'ToolHexDesc')}
                    flavors={flavors}
                    defaultFlavor="hex"
                    historyStorageKey="hex"
                    encode={(bytes, flavor) => encodeBytesHex(bytes, flavor)}
                    decode={(encoded, flavor) => decodeToBytesHex(encoded, flavor)}
                />
            </div>
        </ToolsLayout>
    )
}

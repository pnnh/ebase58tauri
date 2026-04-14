'use client'

import {Link} from 'react-router'
import {ToolsLayout} from '@/layout/layout.tsx'
import styles from './page.module.scss'
import {localText} from '@/utils/language.ts'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'

export function NotFoundPage() {
    const [globalLang] = useAtom(globalLanguageAtom)
    const lang = globalLang

    return (
        <ToolsLayout>
            <div className={styles.pageWrap} style={{textAlign: 'center', marginTop: '15vh'}}>
                <h1>404</h1>
                <p>
                    <Link to="/">{localText(lang, 'AppShortName')}</Link>
                </p>
            </div>
        </ToolsLayout>
    )
}

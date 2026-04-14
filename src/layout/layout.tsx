'use client'

import React, {useEffect} from 'react'
import {useLocation} from 'react-router'
import styles from './layout.module.scss'
import {ContentPublicNavbar} from '@/layout/navbar.tsx'
import {GlobalLayout} from '@/layout/global.tsx'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'
import {localText} from '@/utils/language.ts'

type TitleKey = 'ToolBase58Title' | 'ToolBase64Title' | 'ToolBase32Title' | 'ToolHexTitle' | 'AppName'

const pathToTitleKey: Record<string, Exclude<TitleKey, 'AppName'>> = {
    '/': 'ToolBase64Title',
    '/base58': 'ToolBase58Title',
    '/base64': 'ToolBase64Title',
    '/base32': 'ToolBase32Title',
    '/hex': 'ToolHexTitle',
}

function ToolsLayoutInner({children}: {children: React.ReactNode}) {
    const location = useLocation()
    const [globalLang] = useAtom(globalLanguageAtom)

    useEffect(() => {
        const key = pathToTitleKey[location.pathname] ?? 'AppName'
        const page = localText(globalLang, key)
        const shortName = localText(globalLang, 'AppShortName')
        document.title = `${page} — ${shortName}`
        const descEl = document.querySelector('meta[name="description"]')
        if (descEl) {
            descEl.setAttribute('content', localText(globalLang, 'AppDescription'))
        }
    }, [location.pathname, globalLang])

    return (
        <div className={styles.templateContainer}>
            <div className={styles.templateNavbar}>
                <ContentPublicNavbar />
            </div>
            <div className={styles.templateBody}>
                <div className={styles.bodyContainer}>{children}</div>
            </div>
        </div>
    )
}

export function ToolsLayout({children}: {children: React.ReactNode}) {
    return (
        <GlobalLayout>
            <ToolsLayoutInner>{children}</ToolsLayoutInner>
        </GlobalLayout>
    )
}

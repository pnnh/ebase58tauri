'use client'

import styles from './language.module.scss'

import * as React from 'react'
import MenuItem from '@mui/material/MenuItem'
import {defaultLanguage, getLangDefault, getLangInfo, langEn, supportedLanguages} from '@/utils/language.ts'
import {useAtom} from 'jotai'
import LanguageIcon from '@mui/icons-material/Language'
import {atomWithStorage} from 'jotai/utils'
import {StyledMenu} from '@/components/dropmenu.tsx'
import {getStorage, setStorage} from '@/utils/storage.ts'

export const LanguageKey = 'WELanguage'

function initialLanguageFromStorage(): string {
    const raw = getStorage(LanguageKey)
    if (raw === null || raw === undefined || raw === 'auto') {
        const resolved = getLangDefault(navigator.language, defaultLanguage)
        setStorage(LanguageKey, resolved)
        return resolved
    }
    return getLangDefault(String(raw), defaultLanguage)
}

export const globalLanguageAtom = atomWithStorage(LanguageKey, initialLanguageFromStorage())

export function PSLanguageSelector() {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
    const [language, setLanguage] = useAtom(globalLanguageAtom)
    const safeLang = getLangDefault(language ?? langEn, defaultLanguage)
    const langInfo = getLangInfo(safeLang) ?? getLangInfo(langEn)
    if (!langInfo) {
        throw new Error('Invalid language: ' + safeLang)
    }
    const open = Boolean(anchorEl)
    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget)
    }
    const pickLanguage = (targetLang: string) => {
        setLanguage(targetLang)
        setAnchorEl(null)
    }
    return (
        <>
            <div className={styles.langSelector} onClick={handleClick}>
                <LanguageIcon aria-hidden={undefined} />
                {langInfo.name}
            </div>
            <StyledMenu
                elevation={0}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                anchorEl={anchorEl}
                open={open}
            >
                {supportedLanguages.map(item => (
                    <MenuItem key={item.key} onClick={() => pickLanguage(item.key)} disableRipple>
                        {item.name}
                    </MenuItem>
                ))}
            </StyledMenu>
        </>
    )
}

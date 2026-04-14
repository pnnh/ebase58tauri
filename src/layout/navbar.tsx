import styles from './navbar.module.scss'
import {PSLanguageSelector} from '@/layout/language.tsx'
import {Link, NavLink} from 'react-router'
import {useAtom} from 'jotai'
import {globalLanguageAtom} from '@/layout/language.tsx'
import {localText} from '@/utils/language.ts'

const navLinks = [
    {to: '/base58', key: 'NavBase58' as const},
    {to: '/base64', key: 'NavBase64' as const},
    {to: '/base32', key: 'NavBase32' as const},
    {to: '/hex', key: 'NavHex' as const},
]

export function ContentPublicNavbar() {
    const [globalLang] = useAtom(globalLanguageAtom)
    const lang = globalLang

    return (
        <div className={styles.navHeader}>
            <div className={styles.leftNav}>
                <Link className={styles.brandLink} to="/">
                    <img src="/logo48.png" alt="" />
                </Link>
                <nav className={styles.navLinks} aria-label="Tools">
                    {navLinks.map(item => (
                        <NavLink
                            key={item.to}
                            className={({isActive}) =>
                                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
                            }
                            to={item.to}
                        >
                            {localText(lang, item.key)}
                        </NavLink>
                    ))}
                </nav>
            </div>
            <div className={styles.rightNav}>
                <PSLanguageSelector />
            </div>
        </div>
    )
}

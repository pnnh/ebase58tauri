import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {createBrowserRouter} from 'react-router'
import {RouterProvider} from 'react-router/dom'
import {NotFoundPage} from '@/pages/notFound.tsx'
import {defaultLanguage, getLangDefault, localText} from '@/utils/language.ts'
import {getStorage} from '@/utils/storage.ts'
import {LanguageKey} from '@/layout/language.tsx'
import {Base58Page} from '@/pages/base58.tsx'
import {Base64Page} from '@/pages/base64.tsx'
import {Base32Page} from '@/pages/base32.tsx'
import {HexPage} from '@/pages/hex.tsx'

const router = createBrowserRouter([
    {
        path: '/',
        Component: Base64Page,
    },
    {
        path: '/base58',
        Component: Base58Page,
    },
    {
        path: '/base64',
        Component: Base64Page,
    },
    {
        path: '/base32',
        Component: Base32Page,
    },
    {
        path: '/hex',
        Component: HexPage,
    },
    {
        path: '*',
        Component: NotFoundPage,
    },
])

const root = document.getElementById('root')

createRoot(root!).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
)

const wantLang = (getStorage(LanguageKey) as string) || navigator.language
const targetLang = getLangDefault(wantLang, defaultLanguage)
document.documentElement.lang = targetLang
document.title = localText(targetLang, 'AppName')
const descEl = document.querySelector('meta[name="description"]')
if (descEl) {
    descEl.setAttribute('content', localText(targetLang, 'AppDescription'))
}

import langEnData from '@/locales/en/messages.json' with {type: 'json'}
import langEsData from '@/locales/es/messages.json' with {type: 'json'}
import langFrData from '@/locales/fr/messages.json' with {type: 'json'}
import langDeData from '@/locales/de/messages.json' with {type: 'json'}
import langJaData from '@/locales/ja/messages.json' with {type: 'json'}
import langPtData from '@/locales/pt/messages.json' with {type: 'json'}
import langZhCNData from '@/locales/zh_CN/messages.json' with {type: 'json'}
import langZhTWData from '@/locales/zh_TW/messages.json' with {type: 'json'}

export const langEn = 'en'
export const langEs = 'es'
export const langFr = 'fr'
export const langDe = 'de'
export const langJa = 'ja'
export const langZh = 'zh'
export const langZhTW = 'zh-TW'
export const langPt = 'pt'

export const defaultLanguage = langEn

export const supportedLanguages = [
    {key: langEn, name: 'English'},
    {key: langEs, name: 'Español'},
    {key: langFr, name: 'Français'},
    {key: langDe, name: 'Deutsch'},
    {key: langPt, name: 'Português'},
    {key: langJa, name: '日本語'},
    {key: langZh, name: '简体中文'},
    {key: langZhTW, name: '繁體中文'},
]

export const languageDataMap: {[key: string]: typeof langEnData} = {
    [langEn]: langEnData,
    [langEs]: langEsData,
    [langFr]: langFrData,
    [langDe]: langDeData,
    [langJa]: langJaData,
    [langZh]: langZhCNData,
    [langZhTW]: langZhTWData,
    [langPt]: langPtData,
}

export function getLangInfo(lang: string): {key: string; name: string} | undefined {
    const targetLang = getLangDefault(lang, defaultLanguage)
    return supportedLanguages.find(item => item.key === targetLang)
}

export function getLanguageData(lang: string): typeof langEnData {
    const targetLang = getLangDefault(lang, defaultLanguage)
    const langData = languageDataMap[targetLang]
    if (langData) {
        return langData
    }
    return languageDataMap[defaultLanguage]
}

export function getLangDefault(wantLang: string, fallbackLang: string): string {
    if (!wantLang || wantLang === 'auto') {
        wantLang = navigator.language
    }
    if (supportedLanguages.findIndex(item => item.key === wantLang) !== -1) {
        return wantLang
    }
    if (wantLang === 'zh-CN' || wantLang === 'zh-SG' || wantLang === 'zh-Hans') {
        return langZh
    }
    if (wantLang === 'zh-TW' || wantLang === 'zh-HK' || wantLang === 'zh-MO' || wantLang === 'zh-Hant') {
        return langZhTW
    }
    for (const item of supportedLanguages) {
        if (item.key === langZhTW) {
            continue
        }
        if (wantLang.startsWith(`${item.key}-`)) {
            return item.key
        }
    }
    return fallbackLang
}

export function localText(lang: string, keyName: keyof typeof langEnData): string {
    const langData = getLanguageData(lang)
    if (langData && langData[keyName] && langData[keyName].message) {
        return langData[keyName].message
    }
    return langEnData[keyName].message
}

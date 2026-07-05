import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import cs from './cs.json'
import en from './en.json'

const savedLang = typeof window !== 'undefined'
  ? localStorage.getItem('cubesolver-lang') ?? 'cs'
  : 'cs'

i18n.use(initReactI18next).init({
  resources: {
    cs: { translation: cs },
    en: { translation: en },
  },
  lng: savedLang,
  fallbackLng: 'cs',
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('cubesolver-lang', lng)
})

export default i18n

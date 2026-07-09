import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_LANG,
  STORAGE_KEY,
  SUPPORTED_LANGS,
  messages,
  type Lang,
  type MessageKey,
} from './index'

type I18nContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: MessageKey) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function getInitialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && (SUPPORTED_LANGS as string[]).includes(saved)) {
    return saved as Lang
  }

  const browser = navigator.language.slice(0, 2).toLowerCase()
  if ((SUPPORTED_LANGS as string[]).includes(browser)) {
    return browser as Lang
  }

  return DEFAULT_LANG
}

function getNestedValue(obj: any, keyPath: string): string {
  const keys = keyPath.split('.')
  let value = obj
  for (const key of keys) {
    value = value?.[key]
  }
  return typeof value === 'string' ? value : keyPath
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(getInitialLang)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang)
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      t: (key) => getNestedValue(messages[lang], key),
    }),
    [lang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within <I18nProvider>')
  return ctx
}

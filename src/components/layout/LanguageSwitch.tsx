import { useI18n } from '@/i18n/I18nProvider'
import { Globe } from 'lucide-react'

export function LanguageSwitch() {
  const { lang, setLang } = useI18n()

  const toggle = () => {
    setLang(lang === 'cs' ? 'en' : 'cs')
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm hover:bg-muted transition-colors"
      title={lang === 'cs' ? 'Switch to English' : 'Přepnout na češtinu'}
    >
      <Globe className="w-4 h-4" />
      <span className="uppercase font-medium">{lang}</span>
    </button>
  )
}

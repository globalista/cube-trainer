import { useTranslation } from 'react-i18next'
import { Globe } from 'lucide-react'

export function LanguageSwitch() {
  const { i18n } = useTranslation()

  const toggle = () => {
    i18n.changeLanguage(i18n.language === 'cs' ? 'en' : 'cs')
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm hover:bg-muted transition-colors"
      title={i18n.language === 'cs' ? 'Switch to English' : 'Přepnout na češtinu'}
    >
      <Globe className="w-4 h-4" />
      <span className="uppercase font-medium">{i18n.language}</span>
    </button>
  )
}

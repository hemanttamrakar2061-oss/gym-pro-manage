import { useLanguageStore } from '../../store/languageStore'
import api from '../../services/api'
import { useAuthStore } from '../../store/authStore'

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguageStore()
  const token = useAuthStore((s) => s.token)

  const toggle = async () => {
    const next = language === 'en' ? 'ne' : 'en'
    setLanguage(next)
    if (token) {
      try { await api.put('/api/auth/language', { language: next }) } catch {}
    }
  }

  return (
    <button
      onClick={toggle}
      className="rounded-full border border-hairline bg-white text-muted hover:text-ink hover:border-ink px-4 py-1.5 text-body-sm font-semibold transition-colors"
    >
      {language === 'en' ? 'नेपाली' : 'English'}
    </button>
  )
}

// gym-app/frontend/src/pages/admin/Settings.jsx
import { useTranslation } from 'react-i18next'
import { useLanguageStore } from '../../store/languageStore'

export default function AdminSettings() {
  const { t } = useTranslation()
  const { language, setLanguage } = useLanguageStore()

  return (
    <div className="max-w-lg">
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('settings.title')}</h1>
      <div className="bg-surface-elevated rounded-lg p-8 mb-6">
        <h2 className="text-heading-sm font-medium text-on-dark mb-6">{t('settings.language')}</h2>
        <div className="flex gap-3">
          {[['en', 'English'], ['ne', 'नेपाली']].map(([code, label]) => (
            <button key={code} type="button" onClick={() => setLanguage(code)}
              className={`flex-1 py-3 rounded-md text-body-sm font-semibold border transition-colors ${language === code ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-surface-elevated rounded-lg p-8">
        <h2 className="text-heading-sm font-medium text-on-dark mb-4">Gym Information</h2>
        <p className="text-body-sm text-on-dark-mute">Gym name, contact details, and hours are configured via the database seed. Edit <code className="text-primary">backend/src/database/seed.js</code> to update.</p>
      </div>
    </div>
  )
}

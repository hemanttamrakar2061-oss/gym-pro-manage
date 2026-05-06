// gym-app/frontend/src/pages/member/Settings.jsx
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLanguageStore } from '../../store/languageStore'
import api from '../../services/api'
import Button from '../../components/ui/Button'

export default function MemberSettings() {
  const { t } = useTranslation()
  const { language, setLanguage } = useLanguageStore()
  const [pwForm, setPwForm] = useState({ next: '', confirm: '' })
  const [pwMsg, setPwMsg] = useState(null)
  const [pwError, setPwError] = useState(null)
  const [pwLoading, setPwLoading] = useState(false)

  const changeLang = async (lang) => {
    setLanguage(lang)
    try { await api.put('/api/auth/language', { language: lang }) } catch {}
  }

  const changePw = async (e) => {
    e.preventDefault()
    if (pwLoading) return
    if (pwForm.next !== pwForm.confirm) { setPwError('Passwords do not match'); return }
    if (pwForm.next.length < 8) { setPwError('Password must be at least 8 characters'); return }
    setPwLoading(true); setPwError(null); setPwMsg(null)
    try {
      await api.put('/api/auth/change-password', { password: pwForm.next })
      setPwMsg('Password updated successfully')
      setPwForm({ next: '', confirm: '' })
    } catch (err) {
      setPwError(err.response?.data?.message || t('common.error'))
    } finally {
      setPwLoading(false)
    }
  }

  const inputClass = 'w-full rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3.5 text-body-md focus:outline-none focus:ring-2 focus:ring-primary'

  return (
    <div className="max-w-lg">
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('settings.title')}</h1>
      <div className="bg-surface-elevated rounded-lg p-8 mb-6">
        <h2 className="text-heading-sm font-medium text-on-dark mb-6">{t('settings.language')}</h2>
        <div className="flex gap-3">
          {[['en', 'English'], ['ne', 'नेपाली']].map(([code, label]) => (
            <button key={code} type="button" onClick={() => changeLang(code)}
              className={`flex-1 py-3 rounded-md text-body-sm font-semibold border transition-colors ${language === code ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-surface-elevated rounded-lg p-8">
        <h2 className="text-heading-sm font-medium text-on-dark mb-6">{t('settings.password')}</h2>
        {pwMsg && <p className="text-body-sm text-green-400 mb-4">{pwMsg}</p>}
        {pwError && <p className="text-body-sm text-red-400 mb-4">{pwError}</p>}
        <form onSubmit={changePw} className="flex flex-col gap-5">
          <div><label className="text-body-sm text-stone font-medium block mb-1">New Password</label>
            <input type="password" className={inputClass} value={pwForm.next} onChange={e => setPwForm(f => ({ ...f, next: e.target.value }))} minLength={8} required /></div>
          <div><label className="text-body-sm text-stone font-medium block mb-1">Confirm Password</label>
            <input type="password" className={inputClass} value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} required /></div>
          <Button type="submit" variant="primary" disabled={pwLoading}>{pwLoading ? t('common.loading') : t('settings.save')}</Button>
        </form>
      </div>
    </div>
  )
}

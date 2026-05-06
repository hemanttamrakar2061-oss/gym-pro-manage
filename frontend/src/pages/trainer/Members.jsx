// gym-app/frontend/src/pages/trainer/Members.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function TrainerMembers() {
  const { t } = useTranslation()
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/trainer/members').then(r => setMembers(r.data.members || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const filtered = members.filter(m =>
    (m.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (m.email ?? '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('trainer.members')}</h1>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`${t('common.search')}...`}
        className="w-full max-w-sm rounded-md border border-hairline-dark bg-surface-elevated text-on-dark px-4 py-3 text-body-md mb-6 focus:outline-none focus:ring-2 focus:ring-primary" />
      <div className="bg-surface-elevated rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-hairline-dark">
            <tr>
              {['Name', 'Email', 'Goal', 'Level', 'Days Attended', ''].map(h => (
                <th key={h} className="text-left px-6 py-4 text-caption text-on-dark-mute font-semibold uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="border-b border-hairline-dark last:border-0 hover:bg-surface-deep transition-colors">
                <td className="px-6 py-4 text-body-sm font-semibold text-on-dark">{m.full_name}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute">{m.email}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute">{m.fitness_goal || '—'}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute capitalize">{m.experience_level || '—'}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark">{m.total_days}</td>
                <td className="px-6 py-4">
                  <Link to={`/trainer/members/${m.id}`} className="text-primary text-body-sm hover:underline">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-body-sm text-on-dark-mute text-center p-8">{t('common.noData')}</p>}
      </div>
    </div>
  )
}

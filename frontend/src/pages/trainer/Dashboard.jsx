// gym-app/frontend/src/pages/trainer/Dashboard.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'
import Button from '../../components/ui/Button'

export default function TrainerDashboard() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    api.get('/api/trainer/dashboard').then(r => setData(r.data)).catch(() => setError(true))
  }, [])

  if (error) return <p className="text-body-sm text-red-400 pt-8">{t('common.error')}</p>
  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-2">{t('trainer.dashboard')}</h1>
      <p className="text-body-sm text-on-dark-mute mb-8">{data.totalMembers} members assigned</p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.members.map(m => (
          <div key={m.id} className="bg-surface-elevated rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                {m.full_name?.[0] ?? '?'}
              </div>
              <div>
                <p className="text-body-md font-semibold text-on-dark">{m.full_name}</p>
                <p className="text-caption text-on-dark-mute capitalize">{m.experience_level || 'beginner'}</p>
              </div>
            </div>
            <p className="text-body-sm text-on-dark-mute mb-1">Goal: <span className="text-on-dark">{m.fitness_goal || 'Not set'}</span></p>
            <p className="text-body-sm text-on-dark-mute mb-4">Today: <span className={m.today_done > 0 ? 'text-green-400' : 'text-on-dark'}>{m.today_done} done</span></p>
            <Link to={`/trainer/members/${m.id}`}>
              <Button variant="soft" size="sm" className="w-full">View Profile</Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}

// gym-app/frontend/src/pages/trainer/Reports.jsx
import { useEffect, useState } from 'react'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function TrainerReports() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/trainer/members').then(r => setMembers(r.data.members || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-8">Member Reports</h1>
      {members.length === 0 && <p className="text-body-sm text-on-dark-mute">No members assigned yet.</p>}
      <div className="flex flex-col gap-4">
        {members.map(m => (
          <div key={m.id} className="bg-surface-elevated rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-body-md font-semibold text-on-dark">{m.full_name}</p>
                <p className="text-body-sm text-on-dark-mute">{m.fitness_goal || '—'} · {m.experience_level || '—'}</p>
              </div>
              <div className="text-right">
                <p className="text-display-md font-medium text-on-dark">{m.total_days}</p>
                <p className="text-caption text-on-dark-mute">days attended</p>
              </div>
            </div>
            <div className="bg-surface-deep rounded-full h-2">
              <div className="bg-primary h-2 rounded-full" style={{ width: `${Math.min(100, ((m.total_days || 0) / 30) * 100)}%` }} />
            </div>
            <p className="text-caption text-on-dark-mute mt-2">{Math.round(((m.total_days || 0) / 30) * 100)}% attendance (last 30 days)</p>
          </div>
        ))}
      </div>
    </div>
  )
}

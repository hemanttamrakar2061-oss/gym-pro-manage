// gym-app/frontend/src/pages/trainer/MemberDetail.jsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function MemberDetail() {
  const { t } = useTranslation()
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get(`/api/trainer/members/${id}`)
      .then(r => setData(r.data))
      .catch(err => setError(err.response?.status === 403 ? 'This member is not assigned to you.' : 'Member not found.'))
  }, [id])

  if (error) return (
    <div className="max-w-4xl">
      <Link to="/trainer/members" className="text-on-dark-mute hover:text-on-dark text-body-sm">← Members</Link>
      <p className="text-body-sm text-red-400 mt-4">{error}</p>
    </div>
  )
  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>
  const { member, logs = [], plan } = data
  const exercises = (() => { try { return JSON.parse(plan?.exercises || '[]') } catch { return [] } })().filter(e => e.id)

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/trainer/members" className="text-on-dark-mute hover:text-on-dark text-body-sm">← Members</Link>
        <span className="text-on-dark-mute">/</span>
        <span className="text-body-sm text-on-dark">{member.full_name}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-surface-elevated rounded-lg p-6">
          <h2 className="text-heading-sm font-medium text-on-dark mb-4">Member Info</h2>
          <div className="flex flex-col gap-2">
            {[['Name', member.full_name], ['Email', member.email], ['Goal', member.fitness_goal || '—'], ['Level', member.experience_level || '—'], ['Height', member.height ? `${member.height} cm` : '—'], ['Weight', member.weight ? `${member.weight} kg` : '—']].map(([l, v]) => (
              <div key={l} className="flex gap-2">
                <span className="text-caption text-on-dark-mute w-20 shrink-0">{l}</span>
                <span className="text-body-sm text-on-dark capitalize">{v}</span>
              </div>
            ))}
            {member.injury_notes && (
              <div className="mt-2">
                <span className="text-caption text-on-dark-mute">Injuries:</span>
                <p className="text-body-sm text-on-dark mt-1">{member.injury_notes}</p>
              </div>
            )}
          </div>
        </div>
        {plan && exercises.length > 0 && (
          <div className="bg-surface-elevated rounded-lg p-6">
            <h2 className="text-heading-sm font-medium text-on-dark mb-4">Current Plan: {plan.title}</h2>
            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
              {exercises.map(e => (
                <div key={e.id} className="text-body-sm text-on-dark-mute">
                  {e.day_of_week && <span className="text-caption text-primary mr-2">{e.day_of_week}</span>}
                  {e.exercise_name} — {e.sets}×{e.reps}{e.weight ? ` @ ${e.weight}kg` : ''}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="bg-surface-elevated rounded-lg p-6">
        <h2 className="text-heading-sm font-medium text-on-dark mb-4">Recent Training Logs</h2>
        {logs.length === 0 ? <p className="text-body-sm text-on-dark-mute">No logs yet.</p> : (
          <div className="flex flex-col gap-2">
            {logs.slice(0, 15).map(log => (
              <div key={log.id} className="flex items-center gap-4 py-2 border-b border-hairline-dark last:border-0">
                <span className={`w-4 h-4 rounded-full shrink-0 ${log.completed ? 'bg-green-500' : 'bg-surface-deep border border-hairline-dark'}`} />
                <span className="text-body-sm text-on-dark">{log.exercise_name}</span>
                {log.actual_sets && <span className="text-caption text-on-dark-mute">{log.actual_sets}×{log.actual_reps}</span>}
                {log.actual_weight && <span className="text-caption text-on-dark-mute">{log.actual_weight}kg</span>}
                <span className="text-caption text-on-dark-mute ml-auto">{log.log_date}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

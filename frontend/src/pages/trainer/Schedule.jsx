// gym-app/frontend/src/pages/trainer/Schedule.jsx
import { useEffect, useState } from 'react'
import api from '../../services/api'
import Button from '../../components/ui/Button'

export default function TrainerSchedule() {
  const [members, setMembers] = useState([])
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [marked, setMarked] = useState({})
  const [errors, setErrors] = useState({})

  useEffect(() => {
    api.get('/api/trainer/members').then(r => setMembers(r.data.members || [])).catch(() => {})
  }, [])

  const markAttendance = async (memberId) => {
    try {
      await api.post('/api/trainer/attendance', { member_id: memberId, date })
      setMarked(m => ({ ...m, [memberId]: true }))
    } catch (err) {
      setErrors(e => ({ ...e, [memberId]: err.response?.data?.message || 'Failed' }))
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-display-md font-medium text-on-dark mb-4">Attendance</h1>
      <div className="flex items-center gap-4 mb-8">
        <label className="text-body-sm text-on-dark-mute">Date:</label>
        <input type="date" value={date} onChange={e => { setDate(e.target.value); setMarked({}); setErrors({}) }}
          className="rounded-md border border-hairline-dark bg-surface-elevated text-on-dark px-4 py-2 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary" />
      </div>
      <div className="flex flex-col gap-3">
        {members.map(m => (
          <div key={m.id} className="bg-surface-elevated rounded-lg p-4 flex items-center justify-between">
            <div>
              <p className="text-body-md font-semibold text-on-dark">{m.full_name}</p>
              <p className="text-caption text-on-dark-mute">{m.email}</p>
              {errors[m.id] && <p className="text-caption text-red-400 mt-1">{errors[m.id]}</p>}
            </div>
            <Button variant={marked[m.id] ? 'soft' : 'primary'} size="sm" onClick={() => markAttendance(m.id)} disabled={marked[m.id]}>
              {marked[m.id] ? '✓ Marked' : 'Mark Present'}
            </Button>
          </div>
        ))}
        {members.length === 0 && <p className="text-body-sm text-on-dark-mute">No members assigned yet.</p>}
      </div>
    </div>
  )
}

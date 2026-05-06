// gym-app/frontend/src/pages/trainer/WorkoutPlans.jsx
import { useEffect, useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function WorkoutPlans() {
  const { t } = useTranslation()
  const [members, setMembers] = useState([])
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)
  const savedTimer = useRef(null)
  const emptyForm = { member_id: '', title: '', goal: '', start_date: '', end_date: '', notes: '', exercises: [{ exercise_name: '', sets: '', reps: '', weight: '', duration_minutes: '', day_of_week: '' }] }
  const [form, setForm] = useState(emptyForm)

  useEffect(() => () => clearTimeout(savedTimer.current), [])

  useEffect(() => {
    api.get('/api/trainer/members').then(r => setMembers(r.data.members || [])).catch(() => {})
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setEx = (i, k, v) => setForm(f => { const exs = [...f.exercises]; exs[i] = { ...exs[i], [k]: v }; return { ...f, exercises: exs } })
  const addEx = () => setForm(f => ({ ...f, exercises: [...f.exercises, { exercise_name: '', sets: '', reps: '', weight: '', duration_minutes: '', day_of_week: '' }] }))
  const removeEx = (i) => setForm(f => ({ ...f, exercises: f.exercises.filter((_, j) => j !== i) }))

  const submit = async () => {
    setError(null)
    try {
      await api.post('/api/trainer/workout-plans', {
        ...form,
        member_id: parseInt(form.member_id, 10),
        exercises: form.exercises.filter(e => e.exercise_name).map(e => ({
          ...e,
          sets: parseInt(e.sets, 10) || null,
          reps: parseInt(e.reps, 10) || null,
          weight: parseFloat(e.weight) || null,
          duration_minutes: parseInt(e.duration_minutes, 10) || null,
        })),
      })
      setOpen(false)
      setForm(emptyForm)
      setSaved(true)
      clearTimeout(savedTimer.current)
      savedTimer.current = setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  const inputClass = 'rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-3 py-2.5 text-body-sm focus:outline-none focus:ring-1 focus:ring-primary'

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-display-md font-medium text-on-dark">{t('trainer.workoutPlans')}</h1>
        <Button variant="cobalt" onClick={() => { setError(null); setForm(emptyForm); setOpen(true) }}>+ Create Plan</Button>
      </div>
      {saved && <p className="text-body-sm text-green-400 mb-4">✓ Plan created successfully</p>}
      <Modal open={open} onClose={() => setOpen(false)} title="Create Workout Plan">
        <div className="flex flex-col gap-4">
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3"><p className="text-body-sm text-red-400">{error}</p></div>}
          <div>
            <label className="text-body-sm text-stone font-medium block mb-1">Member</label>
            <select className={`w-full ${inputClass}`} value={form.member_id} onChange={e => set('member_id', e.target.value)}>
              <option value="">Select member</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.full_name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-body-sm text-stone font-medium block mb-1">Plan Title</label>
            <input className={`w-full ${inputClass}`} value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Beginner Strength" />
          </div>
          <div>
            <label className="text-body-sm text-stone font-medium block mb-1">Goal</label>
            <input className={`w-full ${inputClass}`} value={form.goal} onChange={e => set('goal', e.target.value)} placeholder="e.g. Build strength" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-body-sm text-stone font-medium block mb-1">Start Date</label>
              <input type="date" className={`w-full ${inputClass}`} value={form.start_date} onChange={e => set('start_date', e.target.value)} /></div>
            <div><label className="text-body-sm text-stone font-medium block mb-1">End Date</label>
              <input type="date" className={`w-full ${inputClass}`} value={form.end_date} onChange={e => set('end_date', e.target.value)} /></div>
          </div>
          <div>
            <label className="text-body-sm text-stone font-medium block mb-1">Notes</label>
            <input className={`w-full ${inputClass}`} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes for the member" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-body-sm text-stone font-medium">Exercises</label>
              <button type="button" onClick={addEx} className="text-primary text-body-sm hover:underline">+ Add</button>
            </div>
            <div className="flex flex-col gap-3 max-h-60 overflow-y-auto">
              {form.exercises.map((ex, i) => (
                <div key={i} className="bg-surface-deep rounded-md p-3 flex flex-col gap-2">
                  <div className="flex gap-2">
                    <input className={`flex-1 ${inputClass}`} value={ex.exercise_name} onChange={e => setEx(i, 'exercise_name', e.target.value)} placeholder="Exercise name" />
                    <select className={inputClass} value={ex.day_of_week} onChange={e => setEx(i, 'day_of_week', e.target.value)}>
                      <option value="">Day</option>
                      {days.map(d => <option key={d} value={d}>{d.slice(0, 3)}</option>)}
                    </select>
                    <button type="button" onClick={() => removeEx(i)} className="text-on-dark-mute hover:text-red-400 text-lg px-1">×</button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[['sets', 'Sets'], ['reps', 'Reps'], ['weight', 'kg'], ['duration_minutes', 'Min']].map(([k, p]) => (
                      <input key={k} type="number" className={inputClass} value={ex[k]} onChange={e => setEx(i, k, e.target.value)} placeholder={p} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Button variant="primary" onClick={submit} disabled={!form.member_id || !form.title}>Create Plan</Button>
        </div>
      </Modal>
    </div>
  )
}

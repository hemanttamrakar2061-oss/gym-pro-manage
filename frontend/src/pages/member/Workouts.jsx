// gym-app/frontend/src/pages/member/Workouts.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

export default function Workouts() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)
  const [logging, setLogging] = useState({})
  const [error, setError] = useState(null)

  const load = () => api.get('/api/member/workouts/today').then(r => setData(r.data)).catch(() => {})
  useEffect(() => { load() }, [])

  const toggle = async (ex) => {
    setLogging(l => ({ ...l, [ex.id]: true }))
    try {
      await api.post('/api/member/workouts/log', {
        exercise_id: ex.id,
        completed: !ex.completed,
        actual_sets: ex.sets,
        actual_reps: ex.reps,
        actual_weight: ex.weight,
      })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    } finally {
      setLogging(l => ({ ...l, [ex.id]: false }))
    }
  }

  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>
  const { date, exercises } = data
  const done = exercises.filter(e => e.completed).length

  return (
    <div className="max-w-2xl">
      <h1 className="text-display-md font-medium text-on-dark mb-2">{t('workout.today')}</h1>
      <p className="text-body-sm text-on-dark-mute mb-8">{date} · {done}/{exercises.length} completed</p>
      {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-6"><p className="text-body-sm text-red-400">{error}</p></div>}

      {exercises.length === 0 ? (
        <div className="bg-surface-elevated rounded-lg p-10 text-center">
          <p className="text-4xl mb-4">🏋️</p>
          <p className="text-body-lg text-on-dark-mute">{t('workout.noWorkout')}</p>
          <p className="text-body-sm text-on-dark-mute mt-2">Ask your trainer to assign a workout plan.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {exercises.map(ex => (
            <div key={ex.id} className={`bg-surface-elevated rounded-lg p-6 border transition-colors ${ex.completed ? 'border-green-500/30' : 'border-transparent'}`}>
              <div className="flex items-start gap-4">
                <button type="button" onClick={() => toggle(ex)} disabled={logging[ex.id]}
                  className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${ex.completed ? 'bg-green-500 border-green-500' : 'border-on-dark-mute hover:border-primary'}`}>
                  {ex.completed && <span className="text-white text-xs">✓</span>}
                </button>
                <div className="flex-1">
                  <p className={`text-body-md font-semibold ${ex.completed ? 'text-on-dark-mute line-through' : 'text-on-dark'}`}>{ex.exercise_name}</p>
                  <div className="flex gap-4 mt-1 flex-wrap">
                    {ex.sets && <span className="text-caption text-on-dark-mute">{ex.sets} sets</span>}
                    {ex.reps && <span className="text-caption text-on-dark-mute">{ex.reps} reps</span>}
                    {ex.weight && <span className="text-caption text-on-dark-mute">{ex.weight} kg</span>}
                    {ex.duration_minutes && <span className="text-caption text-on-dark-mute">{ex.duration_minutes} min</span>}
                    {ex.day_of_week && <span className="text-caption text-on-dark-mute">{ex.day_of_week}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

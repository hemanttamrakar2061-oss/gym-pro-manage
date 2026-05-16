import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

const DAYS_ORDER = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']

export default function Workouts() {
  const { t } = useTranslation()
  const [view, setView]     = useState('today')
  const [today, setToday]   = useState(null)
  const [week, setWeek]     = useState(null)
  const [logging, setLogging] = useState({})
  const [error, setError]   = useState(null)

  const loadToday = () => api.get('/api/member/workouts/today').then(r => setToday(r.data)).catch(() => setToday({ date: '', exercises: [] }))
  const loadWeek  = () => api.get('/api/member/workouts/week').then(r => setWeek(r.data)).catch(() => setWeek({ exercises: [] }))

  useEffect(() => { loadToday() }, [])
  useEffect(() => { if (view === 'week' && !week) loadWeek() }, [view])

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
      await loadToday()
      if (week) await loadWeek()
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    } finally {
      setLogging(l => ({ ...l, [ex.id]: false }))
    }
  }

  // Group week exercises by day
  const weekByDay = week ? DAYS_ORDER.reduce((acc, day) => {
    const exs = week.exercises.filter(e => e.day_of_week === day)
    if (exs.length) acc[day] = exs
    return acc
  }, {}) : {}
  const unscheduled = week?.exercises.filter(e => !e.day_of_week) || []

  if (!today) return <div className="flex justify-center pt-20"><Spinner /></div>

  const { date, exercises } = today
  const done = exercises.filter(e => e.completed).length

  const tabClass = (t) =>
    `px-4 py-2 text-body-sm font-semibold rounded-sm transition-colors ${view === t ? 'bg-primary text-on-primary' : 'text-muted hover:text-ink hover:bg-surface-soft'}`

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-display-md font-medium text-on-dark">{t('workout.title')}</h1>
        <div className="flex gap-1 bg-surface-deep rounded-md p-1">
          <button className={tabClass('today')} onClick={() => setView('today')}>{t('workout.today')}</button>
          <button className={tabClass('week')}  onClick={() => setView('week')}>{t('workout.thisWeek')}</button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6"><p className="text-body-sm text-red-600">{error}</p></div>}

      {/* ── TODAY VIEW ─────────────────────────────────────────────────── */}
      {view === 'today' && (
        <>
          <p className="text-body-sm text-on-dark-mute mb-6">{date} · {done}/{exercises.length} {t('workout.completed').toLowerCase()}</p>
          {exercises.length === 0 ? (
            <div className="bg-surface-elevated rounded-lg border border-hairline p-10 text-center">
              <p className="text-4xl mb-4">🏋️</p>
              <p className="text-body-lg text-on-dark-mute">{t('workout.noWorkout')}</p>
              <p className="text-body-sm text-muted mt-2 mb-5">{t('workout.noWorkoutHint')}</p>
              <Link to="/member/ai-coach" className="text-primary text-body-sm font-semibold hover:underline">{t('workout.tryAICoach')}</Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {exercises.map(ex => (
                <ExerciseCard key={ex.id} ex={ex} logging={logging[ex.id]} onToggle={toggle} />
              ))}
            </div>
          )}
        </>
      )}

      {/* ── WEEK VIEW ─────────────────────────────────────────────────── */}
      {view === 'week' && (
        <>
          {!week ? (
            <div className="flex justify-center pt-10"><Spinner /></div>
          ) : week.exercises.length === 0 ? (
            <div className="bg-surface-elevated rounded-lg border border-hairline p-10 text-center">
              <p className="text-4xl mb-4">📋</p>
              <p className="text-body-lg text-on-dark-mute">{t('workout.noPlan')}</p>
              <p className="text-body-sm text-muted mt-2 mb-5">{t('workout.noPlanHint')}</p>
              <Link to="/member/ai-coach" className="text-primary text-body-sm font-semibold hover:underline">{t('workout.tryAICoach')}</Link>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(weekByDay).map(([day, exs]) => (
                <div key={day}>
                  <p className="text-body-sm font-semibold text-ink mb-2">{day}</p>
                  <div className="flex flex-col gap-2">
                    {exs.map(ex => (
                      <ExerciseCard key={ex.id} ex={ex} logging={logging[ex.id]} onToggle={toggle} compact />
                    ))}
                  </div>
                </div>
              ))}
              {unscheduled.length > 0 && (
                <div>
                  <p className="text-body-sm font-semibold text-ink mb-2">{t('workout.unscheduled')}</p>
                  <div className="flex flex-col gap-2">
                    {unscheduled.map(ex => (
                      <ExerciseCard key={ex.id} ex={ex} logging={logging[ex.id]} onToggle={toggle} compact />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function ExerciseCard({ ex, logging, onToggle, compact }) {
  return (
    <div className={`bg-surface-elevated rounded-lg border transition-colors ${ex.completed ? 'border-green-200 bg-green-50/30' : 'border-hairline'} ${compact ? 'p-4' : 'p-6'}`}>
      <div className="flex items-start gap-4">
        <button type="button" onClick={() => onToggle(ex)} disabled={logging}
          className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${
            ex.completed ? 'bg-green-500 border-green-500' : 'border-hairline-dark hover:border-primary'
          }`}>
          {ex.completed && <span className="text-white text-xs">✓</span>}
        </button>
        <div className="flex-1 min-w-0">
          <p className={`text-body-sm font-semibold ${ex.completed ? 'text-muted line-through' : 'text-ink'}`}>{ex.exercise_name}</p>
          <div className="flex gap-3 mt-1 flex-wrap">
            {ex.sets           && <span className="text-caption text-muted">{ex.sets} sets</span>}
            {ex.reps           && <span className="text-caption text-muted">{ex.reps} reps</span>}
            {ex.weight         && <span className="text-caption text-muted">{ex.weight} kg</span>}
            {ex.duration_minutes && <span className="text-caption text-muted">{ex.duration_minutes} min</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

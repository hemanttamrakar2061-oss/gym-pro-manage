// gym-app/frontend/src/pages/member/Dashboard.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

export default function MemberDashboard() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/api/member/dashboard').then(r => setData(r.data)).catch(() => {})
  }, [])

  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>

  const { membership, profile, todayWorkout, attendance, latestAI } = data
  const msStatus = membership?.status || 'none'
  const badgeVariant = msStatus === 'active' ? 'active' : msStatus === 'expiring' ? 'expiring' : 'expired'

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('dashboard')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {/* Membership Status */}
        <div className="bg-surface-elevated rounded-lg p-6">
          <p className="text-body-sm text-on-dark-mute mb-3">{t('membership.title')}</p>
          {membership ? (
            <>
              <Badge variant={badgeVariant}>{t(`membership.${msStatus}`)}</Badge>
              <p className="text-heading-lg font-medium text-on-dark mt-3">{membership.plan_name}</p>
              <p className="text-body-sm text-on-dark-mute mt-1">{t('membership.daysLeft', { count: membership.daysLeft })}</p>
              <p className="text-caption text-on-dark-mute mt-1">Expires: {membership.end_date}</p>
            </>
          ) : (
            <>
              <p className="text-body-sm text-on-dark-mute mt-2">{t('membership.noMembership')}</p>
              <Link to="/member/membership"><Button variant="primary" size="sm" className="mt-4">View Plans</Button></Link>
            </>
          )}
        </div>

        {/* Assigned Trainer */}
        <div className="bg-surface-elevated rounded-lg p-6">
          <p className="text-body-sm text-on-dark-mute mb-3">Your Trainer</p>
          {profile?.trainer_name ? (
            <>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-lg">🏋️</div>
                <div>
                  <p className="text-body-md font-semibold text-on-dark">{profile.trainer_name}</p>
                  <p className="text-caption text-on-dark-mute">{profile.trainer_email}</p>
                </div>
              </div>
              <Link to="/member/chat"><Button variant="soft" size="sm">Message Trainer</Button></Link>
            </>
          ) : (
            <p className="text-body-sm text-on-dark-mute mt-2">No trainer assigned yet</p>
          )}
        </div>

        {/* Today's Workout */}
        <div className="bg-surface-elevated rounded-lg p-6">
          <p className="text-body-sm text-on-dark-mute mb-3">{t('workout.today')}</p>
          {todayWorkout?.length > 0 ? (
            <>
              <div className="flex flex-col gap-2">
                {todayWorkout.slice(0, 3).map(ex => (
                  <div key={ex.id} className="flex items-center gap-2">
                    <span className={`w-4 h-4 rounded-full border flex-shrink-0 ${ex.completed ? 'bg-green-500 border-green-500' : 'border-on-dark-mute'}`} />
                    <span className={`text-body-sm ${ex.completed ? 'text-on-dark-mute line-through' : 'text-on-dark'}`}>{ex.exercise_name}</span>
                    <span className="text-caption text-on-dark-mute ml-auto">{ex.sets}×{ex.reps}</span>
                  </div>
                ))}
                {todayWorkout.length > 3 && <p className="text-caption text-on-dark-mute">+{todayWorkout.length - 3} more</p>}
              </div>
              <Link to="/member/workouts"><Button variant="soft" size="sm" className="mt-4">View All</Button></Link>
            </>
          ) : (
            <p className="text-body-sm text-on-dark-mute">{t('workout.noWorkout')}</p>
          )}
        </div>

        {/* Daily Progress */}
        <div className="bg-surface-elevated rounded-lg p-6">
          <p className="text-body-sm text-on-dark-mute mb-3">Today's Progress</p>
          {todayWorkout?.length > 0 ? (
            <>
              <p className="text-display-md font-medium text-on-dark">
                {todayWorkout.filter(e => e.completed).length}/{todayWorkout.length}
              </p>
              <p className="text-body-sm text-on-dark-mute">exercises completed</p>
              <div className="mt-3 bg-surface-deep rounded-full h-2">
                <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${todayWorkout.length ? (todayWorkout.filter(e => e.completed).length / todayWorkout.length) * 100 : 0}%` }} />
              </div>
            </>
          ) : (
            <p className="text-body-sm text-on-dark-mute">No workout today</p>
          )}
        </div>

        {/* Attendance */}
        <div className="bg-surface-elevated rounded-lg p-6">
          <p className="text-body-sm text-on-dark-mute mb-3">Attendance This Month</p>
          <p className="text-display-md font-medium text-on-dark">{attendance}</p>
          <p className="text-body-sm text-on-dark-mute">days attended</p>
          <Link to="/member/progress"><Button variant="soft" size="sm" className="mt-4">View Progress</Button></Link>
        </div>

        {/* AI Recommendation */}
        <div className="bg-surface-elevated rounded-lg p-6">
          <p className="text-body-sm text-on-dark-mute mb-3">AI Recommendation</p>
          {latestAI ? (
            <>
              <p className="text-body-sm text-on-dark line-clamp-4">{latestAI.slice(0, 200)}...</p>
              <Link to="/member/ai-coach"><Button variant="soft" size="sm" className="mt-4">View Full Plan</Button></Link>
            </>
          ) : (
            <>
              <p className="text-body-sm text-on-dark-mute">No AI plan yet.</p>
              <Link to="/member/ai-coach"><Button variant="cobalt" size="sm" className="mt-4">Generate Plan</Button></Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// gym-app/frontend/src/pages/member/Progress.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function Progress() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/api/member/progress').then(r => setData(r.data)).catch(() => setData({ weightHistory: [], attendanceByMonth: [], completionRate: { done: 0, total: 0 } }))
  }, [])

  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>

  const { weightHistory, attendanceByMonth, completionRate } = data
  const pct = completionRate?.total > 0 ? Math.round((completionRate.done / completionRate.total) * 100) : 0

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('progress.title')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Workouts Done', value: completionRate?.done || 0 },
          { label: 'Total Logged', value: completionRate?.total || 0 },
          { label: 'Completion Rate', value: `${pct}%` },
        ].map(s => (
          <div key={s.label} className="bg-surface-elevated rounded-lg p-6">
            <p className="text-body-sm text-on-dark-mute mb-2">{s.label}</p>
            <p className="text-display-md font-medium text-on-dark">{s.value}</p>
          </div>
        ))}
      </div>
      {weightHistory.length > 0 && (
        <div className="bg-surface-elevated rounded-lg p-6 mb-6">
          <h2 className="text-heading-sm font-medium text-on-dark mb-6">{t('progress.weight')} (kg)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={[...weightHistory].reverse()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="log_date" tick={{ fill: '#8d969e', fontSize: 12 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fill: '#8d969e', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#16181a', border: '1px solid #ffffff12', borderRadius: 12 }} labelStyle={{ color: '#fff' }} itemStyle={{ color: '#494fdf' }} />
              <Line type="monotone" dataKey="weight" stroke="#494fdf" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      {attendanceByMonth.length > 0 && (
        <div className="bg-surface-elevated rounded-lg p-6">
          <h2 className="text-heading-sm font-medium text-on-dark mb-6">{t('progress.attendance')}</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[...attendanceByMonth].reverse()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="month" tick={{ fill: '#8d969e', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8d969e', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#16181a', border: '1px solid #ffffff12', borderRadius: 12 }} labelStyle={{ color: '#fff' }} itemStyle={{ color: '#494fdf' }} />
              <Bar dataKey="days" fill="#494fdf" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

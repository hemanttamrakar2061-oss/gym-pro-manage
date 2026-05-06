// gym-app/frontend/src/pages/admin/Reports.jsx
import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function AdminReports() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => { api.get('/api/admin/reports').then(r => setData(r.data)).catch(() => setError(true)) }, [])
  if (error) return <p className="text-body-sm text-red-400 pt-8">Failed to load reports.</p>
  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-8">Reports</h1>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-surface-elevated rounded-lg p-6">
          <h2 className="text-heading-sm font-medium text-on-dark mb-6">Monthly Revenue (Rs.)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[...data.revenueByMonth].reverse()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="month" tick={{ fill: '#8d969e', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8d969e', fontSize: 12 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: '#16181a', border: '1px solid #ffffff12', borderRadius: 12 }} labelStyle={{ color: '#fff' }} itemStyle={{ color: '#494fdf' }} formatter={v => [`Rs. ${v.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="total" fill="#494fdf" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-surface-elevated rounded-lg p-6">
          <h2 className="text-heading-sm font-medium text-on-dark mb-6">Monthly Active Members</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[...data.attendanceByMonth].reverse()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="month" tick={{ fill: '#8d969e', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8d969e', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#16181a', border: '1px solid #ffffff12', borderRadius: 12 }} labelStyle={{ color: '#fff' }} itemStyle={{ color: '#4f55f1' }} />
              <Bar dataKey="active_members" fill="#4f55f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {data.popularPlan && (
          <div className="bg-primary rounded-lg p-6">
            <p className="text-body-sm text-on-primary/70 mb-2">Most Popular Plan</p>
            <p className="text-display-md font-medium text-on-primary">{data.popularPlan.name}</p>
            <p className="text-body-sm text-on-primary/80 mt-1">{data.popularPlan.count} active memberships</p>
          </div>
        )}
      </div>
    </div>
  )
}

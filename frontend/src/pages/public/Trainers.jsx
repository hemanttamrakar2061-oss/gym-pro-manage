// gym-app/frontend/src/pages/public/Trainers.jsx
import { useEffect, useState } from 'react'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function Trainers() {
  const [trainers, setTrainers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/public/trainers').then(r => setTrainers(r.data.trainers || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <section className="bg-canvas-dark px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-display-lg font-medium text-on-dark mb-4">Our Trainers</h1>
          <p className="text-body-lg text-on-dark-mute mb-16">Certified professionals dedicated to your fitness success.</p>
          {loading ? <div className="flex justify-center"><Spinner /></div> : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trainers.map(tr => (
                <div key={tr.id} className="bg-surface-elevated rounded-lg p-8">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl mb-4">🏋️</div>
                  <h2 className="text-heading-sm font-medium text-on-dark">{tr.full_name}</h2>
                  <p className="text-body-sm text-primary mt-1">{tr.specialization}</p>
                  <p className="text-body-sm text-on-dark-mute mt-1">{tr.experience_years} years experience</p>
                  {tr.certification && <p className="text-caption text-on-dark-mute mt-1">📜 {tr.certification}</p>}
                  {tr.bio && <p className="text-body-sm text-on-dark-mute mt-3">{tr.bio}</p>}
                  <p className="text-body-sm text-on-dark-mute mt-3">👥 {tr.member_count || 0} members</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

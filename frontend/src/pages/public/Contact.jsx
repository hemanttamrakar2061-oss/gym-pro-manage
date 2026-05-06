// gym-app/frontend/src/pages/public/Contact.jsx
import { useState } from 'react'
import Button from '../../components/ui/Button'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const inputClass = 'w-full rounded-md border border-hairline-light bg-canvas-light text-ink px-4 py-3.5 text-body-md focus:outline-none focus:ring-2 focus:ring-primary'

  return (
    <div>
      <section className="bg-canvas-dark px-6 py-24">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h1 className="text-display-lg font-medium text-on-dark mb-6">Get in touch</h1>
            <p className="text-body-lg text-on-dark-mute mb-8">Questions about membership, trainers, or the platform? We're here to help.</p>
            <div className="flex flex-col gap-4">
              {[['📍', 'Location', 'Kathmandu, Nepal'], ['📞', 'Phone', '+977 1 4XXXXXX'], ['✉️', 'Email', 'info@gympro.com.np'], ['⏰', 'Hours', 'Sun–Fri: 6am–9pm']].map(([icon, label, val]) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="text-xl">{icon}</span>
                  <div>
                    <p className="text-body-sm font-semibold text-on-dark">{label}</p>
                    <p className="text-body-sm text-on-dark-mute">{val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-surface-elevated rounded-lg p-8">
            {sent ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-4">✅</p>
                <h2 className="text-heading-md font-medium text-on-dark mb-2">Message sent!</h2>
                <p className="text-body-sm text-on-dark-mute">We'll get back to you soon.</p>
              </div>
            ) : (
              <form className="flex flex-col gap-5" onSubmit={e => { e.preventDefault(); setSent(true) }}>
                <div><label className="text-body-sm text-stone font-medium block mb-1">Name</label>
                  <input className={inputClass} value={form.name} onChange={e => set('name', e.target.value)} required /></div>
                <div><label className="text-body-sm text-stone font-medium block mb-1">Email</label>
                  <input type="email" className={inputClass} value={form.email} onChange={e => set('email', e.target.value)} required /></div>
                <div><label className="text-body-sm text-stone font-medium block mb-1">Message</label>
                  <textarea className={inputClass} rows={5} value={form.message} onChange={e => set('message', e.target.value)} required /></div>
                <Button type="submit" variant="primary" className="w-full">Send Message</Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

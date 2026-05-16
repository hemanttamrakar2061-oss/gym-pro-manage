import { Outlet, Link } from 'react-router-dom'
import NavBar from '../components/nav/NavBar'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-white">
      <NavBar />
      <main className="pt-16">
        <Outlet />
      </main>
      <footer className="bg-surface-soft border-t border-hairline px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <p className="text-body-sm font-semibold text-primary mb-4">GymPro Nepal</p>
              <p className="text-body-sm text-muted">Your fitness journey starts here.</p>
            </div>
            <div>
              <p className="text-body-sm font-semibold text-ink mb-4">Company</p>
              <div className="flex flex-col gap-2">
                {['About', 'Trainers', 'Pricing', 'Contact'].map(l => (
                  <Link key={l} to={`/${l.toLowerCase()}`} className="text-body-sm text-muted hover:text-ink transition-colors">{l}</Link>
                ))}
              </div>
            </div>
            <div>
              <p className="text-body-sm font-semibold text-ink mb-4">Members</p>
              <div className="flex flex-col gap-2">
                {[['Login', '/login'], ['Register', '/register']].map(([l, h]) => (
                  <Link key={l} to={h} className="text-body-sm text-muted hover:text-ink transition-colors">{l}</Link>
                ))}
              </div>
            </div>
            <div>
              <p className="text-body-sm font-semibold text-ink mb-4">Contact</p>
              <p className="text-body-sm text-muted">Kathmandu, Nepal</p>
              <p className="text-body-sm text-muted mt-1">info@gympro.com.np</p>
            </div>
          </div>
          <div className="border-t border-hairline pt-8">
            <p className="text-caption text-muted">&copy; {new Date().getFullYear()} GymPro Nepal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// gym-app/frontend/src/pages/public/About.jsx
export default function About() {
  return (
    <div>
      <section className="bg-canvas-dark px-6 py-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-display-lg font-medium text-on-dark mb-8">About GymPro Nepal</h1>
          <p className="text-body-lg text-on-dark-mute mb-6">GymPro Nepal was founded to bring modern gym management technology to Nepali fitness centres. We believe every member deserves personalised guidance, every trainer deserves great tools, and every gym deserves a professional platform.</p>
          <p className="text-body-lg text-on-dark-mute">Our platform is fully bilingual — English and Nepali — making it accessible to everyone.</p>
        </div>
      </section>
      <section className="bg-canvas-light px-6 py-24">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-display-md font-medium text-ink mb-12">Our Mission</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '🎯', title: 'Results-Focused', desc: 'Every feature is designed to help members achieve their fitness goals faster.' },
              { icon: '🤝', title: 'Trainer-Member Connection', desc: 'We bridge the gap between trainers and members with real-time communication.' },
              { icon: '🇳🇵', title: 'Made for Nepal', desc: 'Built with Nepali culture and language in mind, for gyms across Nepal.' },
            ].map(v => (
              <div key={v.title} className="text-center">
                <span className="text-5xl mb-4 block">{v.icon}</span>
                <h3 className="text-heading-sm font-medium text-ink mb-2">{v.title}</h3>
                <p className="text-body-sm text-muted">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

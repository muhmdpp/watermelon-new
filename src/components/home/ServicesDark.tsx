import { Link } from 'react-router-dom'
import { Compass, PenTool, BookOpen, Globe, TrendingUp, Layers } from 'lucide-react'
import './ServicesDark.css'

const SERVICES = [
  { title: 'Brand Strategy', icon: Compass, color: '#8AFF24',
    text: 'The strategic foundation: positioning, naming and voice that set you up to lead your market.' },
  { title: 'Logo & Identity', icon: PenTool, color: '#C9FF96',
    text: 'Distinctive marks and complete identity systems that scale from a favicon to a billboard.' },
  { title: 'Print & Editorial', icon: BookOpen, color: '#FFFFFF',
    text: 'Brochures, annual reports and itineraries designed to be read, kept and remembered.' },
  { title: 'Web Experiences', icon: Globe, color: '#8AFF24',
    text: 'High-performance websites and digital products built around frictionless journeys.' },
  { title: 'Digital Marketing & Social', icon: TrendingUp, color: '#C9FF96',
    text: 'Data-driven campaigns, social growth and conversion funnels that move real numbers.' },
  { title: 'Design Systems', icon: Layers, color: '#FFFFFF',
    text: 'Guidelines and component libraries that keep every touchpoint consistent as you grow.' },
]

export default function ServicesDark() {
  return (
    <section className="svc" id="services">
      <header className="svc__head">
        <span className="wm-eyebrow svc__eyebrow">What we offer</span>
        <h2 className="svc__title">Everything a brand needs<br />to grow, under one roof.</h2>
      </header>

      <div className="svc__grid">
        {SERVICES.map(({ title, icon: Icon, color, text }, i) => (
          <article key={title} className="svc-card" style={{ '--tilt': `${[-2, 1.5, -1, 2, -1.5, 1][i]}deg` } as React.CSSProperties}>
            <span className="svc-card__icon" style={{ color }}><Icon size={30} strokeWidth={2.2} /></span>
            <h3 className="svc-card__title">{title}</h3>
            <p className="svc-card__text">{text}</p>
            <Link to="/#contact" className="svc-card__link">Start a project →</Link>
          </article>
        ))}
      </div>
    </section>
  )
}

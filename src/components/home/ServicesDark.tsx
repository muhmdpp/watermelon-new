import { Compass, PenTool, BookOpen, Globe, TrendingUp, Layers } from 'lucide-react'
import './ServicesDark.css'

// Same WhatsApp number the contact form uses
const WHATSAPP_NUMBER = '916282021848'

const whatsappLink = (service: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Watermelon! I'm interested in ${service}. Can we talk about a project?`
  )}`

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
          <a
            key={title}
            href={whatsappLink(title)}
            target="_blank"
            rel="noreferrer"
            className="svc-card"
            aria-label={`${title}: start a project on WhatsApp`}
            style={{ '--tilt': `${[-2, 1.5, -1, 2, -1.5, 1][i]}deg` } as React.CSSProperties}
          >
            <span className="svc-card__icon" style={{ color }}><Icon size={30} strokeWidth={2.2} /></span>
            <h3 className="svc-card__title">{title}</h3>
            <p className="svc-card__text">{text}</p>
            <span className="svc-card__link">Start a project on WhatsApp →</span>
          </a>
        ))}
      </div>
    </section>
  )
}

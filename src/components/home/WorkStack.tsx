import { Link } from 'react-router-dom'
import './WorkStack.css'

// paper: the card colour, matched to the edge of the picture so the two blend
// size, x, y: picture height next to the card's, and how far it runs off the right and top
const CARDS = [
  { slug: 'orama-travel-brochure', name: 'Orama Holidays', kind: 'Travel brochure', paper: '#052f6c', size: 122, x: -11, y: -3 },
  { slug: 'kerala-audit-report', name: 'Kerala Audit', kind: 'Annual report', paper: '#e0e0e0', light: true, size: 122, x: -13, y: -8 },
  { slug: 'krispi', name: 'Krispi', kind: 'Brand identity', paper: '#dc2434', size: 150, x: -8, y: -38 },
  { slug: 'rajab', name: 'Rajab', kind: 'Brand refresh', paper: '#36447a', size: 142, x: -6, y: -6 },
  { slug: 'asli-malabari', name: 'Asli Malabari', kind: 'Restaurant identity', paper: '#4d0a0f', size: 120, x: -7, y: -10 },
  { slug: 'wonderbee', name: 'Wonderbee', kind: 'Logo and identity', paper: '#22386f', size: 135, x: -4, y: -16 },
]

export default function WorkStack() {
  return (
    <section className="work" id="work">
      <h2 className="work__title">Work you’ll remember</h2>

      <div className="work__stack">
        {CARDS.map((c, i) => (
          <Link
            key={c.slug}
            to={`/portfolio/${c.slug}`}
            className={`work-card${c.light ? ' work-card--light' : ''}`}
            style={{ '--i': i, '--paper': c.paper, '--size': `${c.size}%`, '--x': `${c.x}%`, '--y': `${c.y}%` } as React.CSSProperties}
          >
            <img src={`/portfolio/cards/${c.slug}.webp`} alt="" className="work-card__img" loading="lazy" />
            <h3 className="work-card__name">{c.name}<span>{c.kind}</span></h3>
            <span className="work-card__go">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="16" />
                <path d="M11.5 20.5l9-9M13 11.5h7.5V19" />
              </svg>
              View project
            </span>
          </Link>
        ))}
      </div>

      <Link to="/portfolio" className="work__all">See all work</Link>
    </section>
  )
}

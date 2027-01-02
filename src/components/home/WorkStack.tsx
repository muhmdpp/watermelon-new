import { Link } from 'react-router-dom'
import './WorkStack.css'

// did: what we did for them, made: what we handed over. Keep both to facts from projectsData
// paper: the card colour, matched to the edge of the picture so the two blend
// size, x, y: picture height next to the card's, and how far it runs off the right and top
const CARDS = [
  { slug: 'orama-travel-brochure', name: 'Orama Holidays',
    did: 'Turned one layout into dozens of tours',
    made: 'brochure design, itinerary layout and a print system',
    paper: '#052f6c', size: 122, x: -11, y: -3 },
  { slug: 'kerala-audit-report', name: 'Kerala State Audit Department',
    did: 'Made a state audit easy to read',
    made: 'annual report design, page layout and print',
    paper: '#e0e0e0', light: true, size: 122, x: -13, y: -8 },
  { slug: 'krispi', name: 'Krispi',
    did: 'Put the crunch into a name',
    made: 'a sharp-cut logo with a chicken inside, packaging and shop signs',
    paper: '#dc2434', size: 150, x: -8, y: -38 },
  { slug: 'rajab', name: 'Rajab Computer Trading',
    did: 'Made a decades‑old trader look new',
    made: 'a new logo, company stationery, packaging and signs',
    paper: '#36447a', size: 142, x: -6, y: -6 },
  { slug: 'asli-malabari', name: 'Asli Malabari',
    did: 'Took Malabar food to Malaysia',
    made: 'a restaurant logo, full identity and menu',
    paper: '#4d0a0f', size: 120, x: 0, y: -10 },
  { slug: 'wonderbee', name: 'Wonderbee',
    did: 'Hid a bee inside the letter മ',
    made: 'a month of ideas, one logo and a full identity',
    paper: '#22386f', size: 135, x: -4, y: -16 },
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
            <div className="work-card__text">
              <h3 className="work-card__did">{c.did}</h3>
              <p className="work-card__made"><strong>{c.name}:</strong> {c.made}</p>
            </div>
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

      <Link to="/portfolio" className="wm-line work__all"><span>See all work</span></Link>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { useDataContext } from '../../context/DataContext'
import './WorkStack.css'

// Projects featured as stacked cards, in this order
const FEATURED = ['emara', 'akonia', 'orama-travel-brochure', 'krispi', 'asli-malabari', 'kerala-audit-report']

export default function WorkStack() {
  const { projects } = useDataContext()
  const items = FEATURED
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <section className="work" id="work">
      <header className="work__head">
        <span className="wm-eyebrow">Selected work</span>
        <h2 className="work__title">Work you’ll remember</h2>
        <p className="work__sub">Identities that turn heads. Systems that scale. Results that stick.</p>
      </header>

      <div className="work__stack">
        {items.map((p, i) => (
          <Link
            key={p.slug}
            to={`/portfolio/${p.slug}`}
            className="work-card"
            style={{ '--i': i } as React.CSSProperties}
          >
            <div className="work-card__bar">
              <span className="work-card__client">{p.client}</span>
              <span className="work-card__meta">{p.category} · {p.year}</span>
            </div>
            <div className="work-card__body">
              <div className="work-card__text">
                <span className="work-card__num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="work-card__name">{p.title}</h3>
                <ul className="work-card__tags">
                  {p.services.slice(0, 3).map((s) => <li key={s}>{s}</li>)}
                </ul>
                <span className="work-card__cta">View case study →</span>
              </div>
              <div className="work-card__img">
                <img src={p.img} alt={p.title} loading="lazy" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="work__foot">
        <Link to="/portfolio" className="wm-btn wm-btn--lime">Explore all work →</Link>
      </div>
    </section>
  )
}

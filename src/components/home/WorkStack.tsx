import { Link } from 'react-router-dom'
import { useDataContext } from '../../context/DataContext'
import './WorkStack.css'

// Featured projects, in layout order: wide, narrow / narrow, wide / wide, narrow
const FEATURED = ['emara', 'remal-um-ghafa', 'krispi', 'orama-travel-brochure', 'asli-malabari', 'kerala-audit-report']

export default function WorkStack() {
  const { projects } = useDataContext()
  const items = FEATURED
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <section className="work" id="work">
      <h2 className="work__title">Work you’ll remember</h2>

      <div className="work__grid">
        {items.map((p) => (
          <Link key={p.slug} to={`/portfolio/${p.slug}`} className="work-piece">
            <span className="work-piece__img">
              <img src={p.img} alt="" loading="lazy" />
            </span>
            <span className="work-piece__caption">
              <h3 className="work-piece__client">{p.client}</h3>
              <span className="work-piece__kind">{p.category}</span>
            </span>
          </Link>
        ))}
      </div>

      <Link to="/portfolio" className="work__all">See all work</Link>
    </section>
  )
}

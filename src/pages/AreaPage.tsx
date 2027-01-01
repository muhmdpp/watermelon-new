import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import ServiceIcon from '../components/ServiceIcon'
import { useDataContext } from '../context/DataContext'
import { SERVICES, WHATSAPP_NUMBER } from '../data/servicesData'
import type { Area } from '../data/areasData'
import './ServicePage.css'

export default function AreaPage({ area }: { area: Area }) {
  const { projects, blogPosts } = useDataContext()
  const work = area.work
    .map((w) => projects.find((p) => p.slug === w))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
  const [lead, ...rest] = area.intro
  const guides = blogPosts.filter((p) => area.guides?.includes(p.slug))
  const chat = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi Watermelon! I’d like to talk about a project.')}`

  return (
    <>
      <Navbar />
      <main className="service" style={{ '--accent': area.color } as React.CSSProperties}>
        <header className="service__hero service__hero--area">
          <div className="service__heading">
            <h1>{area.title}</h1>
            <p>{area.tagline}</p>
          </div>
          <a href={chat} target="_blank" rel="noreferrer" className="service__go">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="16" />
              <path d="M11.5 20.5l9-9M13 11.5h7.5V19" />
            </svg>
            Start a project
          </a>
        </header>

        <section className="service__intro">
          <p className="service__lead">{lead}</p>
          <div>{rest.map((p) => <p key={p}>{p}</p>)}</div>
        </section>

        <section className="service__work">
          <h2>Work to look at</h2>
          <div className={`service__pieces service__pieces--${work.length}`}>
            {work.map((p) => (
              <Link key={p.slug} to={`/portfolio/${p.slug}`} className="service__piece">
                <img src={p.img} alt={p.title} loading="lazy" />
                <span>{p.client}</span>
              </Link>
            ))}
          </div>
        </section>

        {area.stories && (
          <section className="service__more">
            <h2>What we did for them</h2>
            {area.stories.map((s) => (
              <div key={s.slug} className="service-group service-group--reason">
                <h3>{s.title}</h3>
                <div>
                  <p>{s.text}</p>
                  <Link to={`/portfolio/${s.slug}`}>See the {s.client} project</Link>
                </div>
              </div>
            ))}
          </section>
        )}

        <section className="service__more">
          <h2>What we help with</h2>
          {area.reasons.map((r) => (
            <div key={r.title} className="service-group service-group--reason">
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </section>

        {area.steps && (
          <section className="service__more">
            <h2>How a project runs</h2>
            {area.steps.map((s) => (
              <div key={s.title} className="service-group service-group--reason">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </section>
        )}

        <section className="service__faqs">
          <h2>Good to know</h2>
          <div>
            {area.faqs.map((f, i) => (
              <details key={f.question} open={i === 0}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {guides.length > 0 && (
          <section className="service__guides">
            <h2>Worth reading first</h2>
            <div>{guides.map((g) => <Link key={g.slug} to={`/journal/${g.slug}`}>{g.title}</Link>)}</div>
          </section>
        )}

        <nav className="service__others" aria-label="Services">
          {SERVICES.map((s) => (
            <Link key={s.slug} to={`/services/${s.slug}`} style={{ '--accent': s.color } as React.CSSProperties}>
              <ServiceIcon icon={s.icon} />
              {s.name}
            </Link>
          ))}
        </nav>
      </main>
      <Contact />
      <Footer />
    </>
  )
}

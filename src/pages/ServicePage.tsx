import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import ServiceIcon from '../components/ServiceIcon'
import { useDataContext } from '../context/DataContext'
import { SERVICES, findService, moreServices, serviceId, whatsappLink } from '../data/servicesData'
import NotFoundPage from './NotFoundPage'
import './ServicePage.css'

const Arrow = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="16" />
    <path d="M11.5 20.5l9-9M13 11.5h7.5V19" />
  </svg>
)

export default function ServicePage() {
  const { slug } = useParams<{ slug: string }>()
  const { projects, blogPosts } = useDataContext()
  const service = findService(slug)
  if (!service) return <NotFoundPage />

  const work = service.work
    .map((w) => projects.find((p) => p.slug === w))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
  const [lead, ...rest] = service.intro
  const guides = blogPosts.filter((p) => p.relatedServices.some((r) => r.url.startsWith(`/services/${service.slug}`))).slice(0, 4)

  return (
    <>
      <Navbar />
      <main className="service" style={{ '--accent': service.color } as React.CSSProperties}>
        <header className="service__hero">
          <span className="service__icon"><ServiceIcon icon={service.icon} /></span>
          <Link to="/services" className="service__back">All services</Link>
          <div className="service__heading">
            <h1>{service.title}</h1>
            <p>{service.tagline}</p>
          </div>
          <a href={whatsappLink(service.title)} target="_blank" rel="noreferrer" className="service__go">
            <Arrow />
            Start a project
          </a>
        </header>

        <section className="service__intro">
          <p className="service__lead">{lead}</p>
          <div>{rest.map((p) => <p key={p}>{p}</p>)}</div>
        </section>

        <section className="service__items">
          <h2>What we can do for you</h2>
          {service.items.map((item) => (
            <article key={item.id} id={item.id} className="service-item">
              <h3>{item.name}</h3>
              <div className="service-item__text">
                <p>{item.text}</p>
                <ul aria-label={`${item.name} includes`}>
                  {item.includes.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </div>
              <a href={whatsappLink(item.name)} target="_blank" rel="noreferrer" className="service-item__go" aria-label={`Ask about ${item.name} on WhatsApp`}>
                <Arrow />
              </a>
            </article>
          ))}
        </section>

        <section className="service__more">
          <h2>And everything around it</h2>
          {moreServices(service).map((g) => (
            <div key={g.title} className="service-group">
              <h3>{g.title}</h3>
              <ul>
                {g.services.map(([name, text]) => (
                  <li key={name} id={serviceId(name)}>
                    <a href={whatsappLink(name)} target="_blank" rel="noreferrer">{name}</a>
                    <p>{text}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="service__work">
          <h2>See it in our work</h2>
          <div className={`service__pieces service__pieces--${work.length}`}>
            {work.map((p) => (
              <Link key={p.slug} to={`/portfolio/${p.slug}`} className="service__piece">
                <img src={p.img} alt={p.title} loading="lazy" />
                <span>{p.client}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="service__faqs">
          <h2>Good to know</h2>
          <div>
            {service.faqs.map((f, i) => (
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

        <nav className="service__others" aria-label="Other services">
          {SERVICES.filter((s) => s.slug !== service.slug).map((s) => (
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

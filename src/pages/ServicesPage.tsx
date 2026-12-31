import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import ServiceIcon from '../components/ServiceIcon'
import { SERVICES, everyService } from '../data/servicesData'
import './ServicePage.css'

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main className="services-index">
        <h1 className="services-index__title">Everything a brand needs to grow.</h1>
        <p className="services-index__intro">
          Watermelon Branding is a branding agency for strategy, logos and identity, print, websites, marketing and design systems. Pick one service, or let us look after the lot.
        </p>

        <div className="services-index__list">
          {SERVICES.map((s) => (
            <section key={s.slug} className="services-index__card" style={{ '--accent': s.color } as React.CSSProperties}>
              <span className="services-index__icon"><ServiceIcon icon={s.icon} /></span>
              <h2><Link to={`/services/${s.slug}`}>{s.title}</Link></h2>
              <ul>
                {s.items.map((i) => (
                  <li key={i.id}><Link to={`/services/${s.slug}#${i.id}`}>{i.name}</Link></li>
                ))}
                <li className="services-index__rest">
                  <Link to={`/services/${s.slug}`}>and {everyService(s).length - s.items.length} more</Link>
                </li>
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Contact />
      <Footer />
    </>
  )
}

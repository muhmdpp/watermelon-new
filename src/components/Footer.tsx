import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { SERVICES } from '../data/servicesData'
import { ADDRESS, AREAS } from '../data/areasData'
import SurfacingWord from './home/SurfacingWord'
import './Footer.css'

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null)

  return (
    <footer className="footer" ref={footerRef}>
      <div className="footer__top">
        <div className="footer__connect">
          <img src="/logo-full-light.webp" alt="Watermelon Branding" className="footer__logo" loading="lazy" />
          <h2 className="footer__headline">Let’s grow<br />something together.</h2>
          <a href="mailto:hello@watermelonbranding.in" className="footer__email">hello@watermelonbranding.in</a>
          <a href="https://wa.me/916282021848" target="_blank" rel="noreferrer" className="wm-btn wm-btn--lime">
            Chat on WhatsApp →
          </a>
        </div>

        <nav className="footer__cols" aria-label="Footer">
          <div className="footer__col">
            <span className="footer__label">Explore</span>
            <Link to="/portfolio">Work</Link>
            <Link to="/services">Services</Link>
            <Link to="/#about">About</Link>
            <Link to="/journal">Journal</Link>
            <Link to="/#contact">Contact</Link>
          </div>
          <div className="footer__col">
            <span className="footer__label">Services</span>
            {SERVICES.map((s) => <Link key={s.slug} to={`/services/${s.slug}`}>{s.name}</Link>)}
          </div>
          <div className="footer__col">
            <span className="footer__label">Where we work</span>
            {AREAS.map((a) => <Link key={a.slug} to={`/${a.slug}`}>{a.name}</Link>)}
          </div>
          <div className="footer__col">
            <span className="footer__label">Follow</span>
            <a href="https://www.instagram.com/watermelonbranding.in" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.behance.net/watermelonbranding" target="_blank" rel="noreferrer">Behance</a>
            <a href="https://www.linkedin.com/company/90711949/" target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </nav>
      </div>

      <div className="footer__legal">
        <span>© {new Date().getFullYear()} Watermelon Branding, {ADDRESS.locality}, {ADDRESS.district}, {ADDRESS.region} {ADDRESS.postcode}, India</span>
        <span className="footer__legal-links">
          <Link to="/privacy">Privacy Policy</Link>
          <a href="#">Terms of Service</a>
        </span>
      </div>

      <SurfacingWord areaRef={footerRef} className="footer__word" />
    </footer>
  )
}

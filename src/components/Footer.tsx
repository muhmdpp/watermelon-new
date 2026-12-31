import { useRef } from 'react'
import { Link } from 'react-router-dom'
import SurfacingWord from './home/SurfacingWord'
import './Footer.css'

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null)

  return (
    <footer className="footer" ref={footerRef}>
      <div className="footer__top">
        <div className="footer__connect">
          <img src="/logo-full-light.png" alt="Watermelon Branding" className="footer__logo" />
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
            <Link to="/#services">Services</Link>
            <Link to="/#about">About</Link>
            <Link to="/journal">Journal</Link>
            <Link to="/#contact">Contact</Link>
          </div>
          <div className="footer__col">
            <span className="footer__label">Services</span>
            <Link to="/#services">Brand Strategy</Link>
            <Link to="/#services">Logo &amp; Identity</Link>
            <Link to="/#services">Print &amp; Editorial</Link>
            <Link to="/#services">Web Experiences</Link>
            <Link to="/#services">Digital Marketing</Link>
          </div>
          <div className="footer__col">
            <span className="footer__label">Follow</span>
            <a href="https://www.instagram.com/watermlonbranding.in" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.behance.net/watermelonbranding" target="_blank" rel="noreferrer">Behance</a>
            <a href="https://www.linkedin.com/company/90711949/" target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </nav>
      </div>

      <div className="footer__legal">
        <span>© {new Date().getFullYear()} Watermelon Branding. All rights reserved.</span>
        <span className="footer__legal-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </span>
      </div>

      <SurfacingWord areaRef={footerRef} className="footer__word" />
    </footer>
  )
}

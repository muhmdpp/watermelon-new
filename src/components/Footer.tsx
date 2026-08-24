import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer__container">
        
        {/* Left Links Columns */}
        <div className="footer__columns">
          
          {/* Column 1 — LINKS */}
          <div className="footer__col">
            <span className="footer__col-label">LINKS</span>
            <ul className="footer__list">
              <li>
                <Link to="/portfolio">Portfolio</Link>
              </li>
              <li>
                <Link to="/#services">Services</Link>
              </li>
              <li>
                <Link to="/#about">About</Link>
              </li>
              <li>
                <Link to="/blog">Journal</Link>
              </li>
              <li>
                <Link to="/#contact">Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Column 2 — SUPPORT */}
          <div className="footer__col">
            <span className="footer__col-label">SUPPORT</span>
            <ul className="footer__list">
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
              <li><a href="#">Imprint</a></li>
            </ul>
          </div>

          {/* Column 3 — FOLLOW */}
          <div className="footer__col">
            <span className="footer__col-label">FOLLOW</span>
            <ul className="footer__list">
              <li>
                <a
                  href="https://www.instagram.com/watermlonbranding.in"
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://www.behance.net/watermelonbranding"
                  target="_blank"
                  rel="noreferrer"
                >
                  Behance
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/company/90711949/"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Right Copyright & Watermark */}
        <div className="footer__copyright">
          <div className="footer__copyright-text">
            <span className="footer__brand-name">Watermelon Branding</span>
            <span className="footer__rights">© 2026 All rights reserved</span>
          </div>
          <div className="footer__badge">
            WM
          </div>
        </div>

      </div>
    </footer>
  )
}

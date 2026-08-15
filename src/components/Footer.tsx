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
              <li><a href="/portfolio">Portfolio</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#journal">Journal</a></li>
              <li><a href="#contact">Contact Us</a></li>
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
              <li><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a></li>
              <li><a href="https://linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a></li>
              <li><a href="https://twitter.com" target="_blank" rel="noreferrer">Twitter/X</a></li>
              <li><a href="https://youtube.com" target="_blank" rel="noreferrer">YouTube</a></li>
              <li><a href="https://spotify.com" target="_blank" rel="noreferrer">Spotify</a></li>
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

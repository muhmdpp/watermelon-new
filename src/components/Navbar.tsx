import { useEffect, useState, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

/** overScene: the bar starts clear with white text while the dark window hero is behind it */
export default function Navbar({ overScene = false }: { overScene?: boolean }) {
  const [clear, setClear] = useState(overScene)
  const [minimized, setMinimized] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const lastScrollY = useRef(0)
  const { pathname } = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Minimize on scroll down (past 60px), expand on scroll up or top
      if (currentScrollY > 60 && currentScrollY > lastScrollY.current) {
        setMinimized(true)
      } else if (currentScrollY < lastScrollY.current || currentScrollY <= 60) {
        setMinimized(false)
      }

      if (overScene) {
        // The iMac page fills the view just before the scene ends, so go back to the solid bar a little early
        const hero = document.getElementById('hero')
        setClear(Boolean(hero && hero.getBoundingClientRect().bottom > window.innerHeight * 1.25))
      }

      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [overScene])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  const toggleMobileMenu = () => {
    setMobileMenuOpen(prev => !prev)
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  return (
    <>
      <header className={`navbar${minimized ? ' navbar--minimized' : ''}${clear && !mobileMenuOpen ? ' navbar--clear' : ''}${mobileMenuOpen ? ' navbar--mobile-open' : ''}`}>
        <div className="navbar__inner">

          {/* Left — Logo */}
          <Link to="/" className="navbar__logo" aria-label="Watermelon Branding" onClick={closeMobileMenu}>
            <img
              src={clear && !mobileMenuOpen ? '/logo-full-light.webp' : '/logo-full-dark.webp'}
              alt=""
              className="navbar__logo-img"
            />
          </Link>

          {/* Center — Nav items */}
          <nav className="navbar__nav" aria-label="Main navigation">
            <ul>
              <li>
                <Link to="/portfolio" className="navbar__link">Work</Link>
              </li>
              <li>
                <Link to="/#services" className="navbar__link">Services</Link>
              </li>
              <li>
                <Link to="/#about" className="navbar__link">About</Link>
              </li>
              <li>
                <Link to="/#faq" className="navbar__link">FAQ</Link>
              </li>
              <li>
                <Link to="/#journal" className="navbar__link">Journal</Link>
              </li>
              <li>
                <Link to="/#contact" className="navbar__link">Contact</Link>
              </li>
            </ul>
          </nav>

          {/* Right — CTA & Mobile Hamburger Toggle */}
          <div className="navbar__right">
            <Link to="/#contact" className="navbar__cta" id="navbar-cta">
              Let's Talk
            </Link>

            <button
              className={`navbar__toggle${mobileMenuOpen ? ' navbar__toggle--active' : ''}`}
              onClick={toggleMobileMenu}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              <span className="navbar__toggle-bar" />
              <span className="navbar__toggle-bar" />
              <span className="navbar__toggle-bar" />
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        <div className={`navbar__mobile-menu${mobileMenuOpen ? ' navbar__mobile-menu--open' : ''}`}>
          <ul className="navbar__mobile-links">
            <li>
              <Link to="/portfolio" className="navbar__mobile-link" onClick={closeMobileMenu}>Work</Link>
            </li>
            <li>
              <Link to="/#services" className="navbar__mobile-link" onClick={closeMobileMenu}>Services</Link>
            </li>
            <li>
              <Link to="/#about" className="navbar__mobile-link" onClick={closeMobileMenu}>About</Link>
            </li>
            <li>
              <Link to="/#faq" className="navbar__mobile-link" onClick={closeMobileMenu}>FAQ</Link>
            </li>
            <li>
              <Link to="/#journal" className="navbar__mobile-link" onClick={closeMobileMenu}>Journal</Link>
            </li>
            <li>
              <Link to="/#contact" className="navbar__mobile-link" onClick={closeMobileMenu}>Contact</Link>
            </li>
          </ul>
          <div className="navbar__mobile-cta-wrap">
            <Link to="/#contact" className="navbar__mobile-cta" onClick={closeMobileMenu}>
              Let's Talk
            </Link>
          </div>
        </div>
      </header>

      {/* Backdrop blur overlay when mobile menu is active */}
      {mobileMenuOpen && (
        <div className="navbar__mobile-backdrop" onClick={closeMobileMenu} />
      )}
    </>
  )
}

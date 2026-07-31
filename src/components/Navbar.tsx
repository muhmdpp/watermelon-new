import { useEffect, useState, useRef } from 'react'
import './Navbar.css'

const navItems = ['Work', 'Services', 'About', 'Journal', 'Contact']

export default function Navbar() {
  const [minimized, setMinimized] = useState(false)
  const lastScrollY = useRef(0)

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Minimize on scroll down (past 60px), expand on scroll up or top
      if (currentScrollY > 60 && currentScrollY > lastScrollY.current) {
        setMinimized(true)
      } else if (currentScrollY < lastScrollY.current || currentScrollY <= 60) {
        setMinimized(false)
      }

      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`navbar${minimized ? ' navbar--minimized' : ''}`}>
      <div className="navbar__inner">

        {/* Left — Logo */}
        <a href="/" className="navbar__logo" aria-label="Watermelon Branding">
          <img
            src="/logo-www26.png"
            alt="Watermelon Branding"
            className="navbar__logo-img"
          />
        </a>

        {/* Center — Nav items (Collapses on minimize) */}
        <nav className="navbar__nav" aria-label="Main navigation">
          <ul>
            {navItems.map((item) => (
              <li key={item}>
                <a href={`#${item.toLowerCase()}`} className="navbar__link">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right — CTA */}
        <div className="navbar__right">
          <a href="#contact" className="navbar__cta" id="navbar-cta">
            Let's Talk
          </a>
        </div>

      </div>
    </header>
  )
}

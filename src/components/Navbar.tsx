import { useEffect, useState } from 'react'
import './Navbar.css'

const navItems = ['Work', 'Services', 'About', 'Journal', 'Contact']

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
      <div className="navbar__inner">

        {/* Left — Logo */}
        <a href="/" className="navbar__logo" aria-label="Watermelon Branding">
          <img
            src="/logo-www26.png"
            alt="Watermelon Branding"
            className="navbar__logo-img"
          />
        </a>

        {/* Center — Nav items */}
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

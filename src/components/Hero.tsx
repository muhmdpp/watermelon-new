import { useEffect, useRef } from 'react'
import './Hero.css'

export default function Hero() {
  const textRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Auto-scale the headline to fill the full container width
  useEffect(() => {
    const fit = () => {
      const container = containerRef.current
      const text = textRef.current
      if (!container || !text) return

      text.style.fontSize = '100px'
      const scale = container.clientWidth / text.scrollWidth
      text.style.fontSize = `${100 * scale}px`
    }

    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <section className="hero" id="hero">
      {/* Full-bleed headline */}
      <div className="hero__text-container" ref={containerRef}>
        <div className="hero__text" ref={textRef}>
          <span className="hero__word">Watermelon</span>
          <span className="hero__image-wrap" aria-hidden="true">
            <img
              src="/hero-img.png"
              alt="Branding visual"
              className="hero__inline-img"
              draggable="false"
            />
          </span>
          <span className="hero__word">Branding</span>
        </div>
      </div>

      {/* Bottom row */}
      <div className="hero__bottom">
        <div className="hero__bottom-left">
          <p className="hero__tagline">
            Strategic branding &amp; design<br />
            that makes you impossible to ignore.
          </p>
        </div>
        <div className="hero__bottom-right">
          <a href="#work" className="hero__cta">
            <span>View Our Work</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}

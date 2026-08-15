import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AsciiBackground from './AsciiBackground'
import './Hero.css'

const servicesList = [
  'Brand Strategists',
  'Web Architects',
  'Creative Studio',
  'Growth Partners',
  'Digital Creators'
]

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const wordsRef = useRef<HTMLSpanElement>(null)
  
  const [currentIndex, setCurrentIndex] = useState(0)
  const [animationClass, setAnimationClass] = useState('word-active')

  const currentService = servicesList[currentIndex]
  const [part1, part2] = currentService.split(' ')

  // Responsive Auto-fit function for headline text
  useEffect(() => {
    const container = containerRef.current
    const text = textRef.current
    const words = wordsRef.current

    if (!container || !text || !words) return

    const fitText = () => {
      const isMobile = window.innerWidth <= 768

      if (isMobile) {
        text.style.fontSize = ''
        words.style.fontSize = '100px'
        
        const containerWidth = container.clientWidth
        const subwordSpans = words.querySelectorAll('.hero__subword')
        let maxWordWidth = 0
        
        subwordSpans.forEach((span) => {
          const w = span.getBoundingClientRect().width || (span as HTMLElement).scrollWidth
          if (w > maxWordWidth) maxWordWidth = w
        })

        if (maxWordWidth > 0) {
          const scale = containerWidth / maxWordWidth
          const calculatedFontSize = Math.min(72, Math.max(32, 100 * scale * 0.92))
          words.style.fontSize = `${calculatedFontSize}px`
        }
      } else {
        words.style.fontSize = ''
        text.style.fontSize = '100px'
        
        const containerWidth = container.clientWidth
        const textWidth = text.scrollWidth || text.getBoundingClientRect().width
        
        if (textWidth > 0) {
          const scale = containerWidth / textWidth
          const calculatedFontSize = Math.min(130, Math.max(36, 100 * scale * 0.98))
          text.style.fontSize = `${calculatedFontSize}px`
        }
      }
    }

    fitText()
    window.addEventListener('resize', fitText)

    return () => {
      window.removeEventListener('resize', fitText)
    }
  }, [currentIndex])

  // Rotating words interval animation
  useEffect(() => {
    const timer = setInterval(() => {
      setAnimationClass('word-exit')

      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % servicesList.length)
        setAnimationClass('word-enter')

        requestAnimationFrame(() => {
          setTimeout(() => {
            setAnimationClass('word-active')
          }, 20)
        })
      }, 300)
    }, 3200)

    return () => clearInterval(timer)
  }, [])

  return (
    <section className="hero" ref={heroRef} id="hero">
      {/* Interactive ASCII matrix background */}
      <AsciiBackground />

      {/* Full-bleed headline with dynamic rotating services */}
      <div className="hero__text-container" ref={containerRef}>
        <div className="hero__text" ref={textRef}>
          <span className="hero__word hero__prefix">We're</span>
          <span className="hero__rotating-wrap">
            <span
              ref={wordsRef}
              className={`hero__rotating-words ${animationClass}`}
            >
              <span className="hero__subword">{part1}</span>
              {part2 && <span className="hero__subword">{part2}</span>}
            </span>
          </span>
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
          <Link to="/portfolio" className="hero__cta">
            <span>View Portfolio</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}







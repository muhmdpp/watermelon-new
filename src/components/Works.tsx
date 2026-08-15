import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDataContext } from '../context/DataContext'
import './Works.css'

const TWO_DESKTOP_POSITIONS = [
  { left: '5vw', top: '12%', width: '34vw', height: '64%' },
  { left: '43vw', top: '12%', width: '34vw', height: '64%' },
]

const TWO_MOBILE_POSITIONS = [
  { left: '5vw', top: '10%', width: '72vw', height: '52%' },
  { left: '82vw', top: '10%', width: '72vw', height: '52%' },
]

const FULL_DESKTOP_POSITIONS = [
  { left: '3vw', top: '9%', width: '15vw', height: '33%' },
  { left: '20vw', top: '13%', width: '21vw', height: '52%' },
  { left: '43vw', top: '7%', width: '15vw', height: '31%' },
  { left: '4vw', top: '52%', width: '17vw', height: '36%' },
  { left: '44vw', top: '46%', width: '16vw', height: '38%' },
  { left: '64vw', top: '8%', width: '20vw', height: '46%' },
  { left: '84vw', top: '50%', width: '14vw', height: '32%' },
  { left: '104vw', top: '12%', width: '17.5vw', height: '42%' },
  { left: '124vw', top: '48%', width: '16vw', height: '36%' },
  { left: '143vw', top: '10%', width: '19vw', height: '44%' },
]

const FULL_MOBILE_POSITIONS = [
  { left: '4vw', top: '8%', width: '56vw', height: '40%' },
  { left: '46vw', top: '50%', width: '62vw', height: '42%' },
  { left: '102vw', top: '9%', width: '54vw', height: '39%' },
  { left: '142vw', top: '51%', width: '60vw', height: '41%' },
  { left: '194vw', top: '8%', width: '55vw', height: '40%' },
  { left: '238vw', top: '50%', width: '62vw', height: '42%' },
  { left: '292vw', top: '10%', width: '54vw', height: '39%' },
  { left: '334vw', top: '48%', width: '58vw', height: '41%' },
  { left: '388vw', top: '9%', width: '55vw', height: '40%' },
  { left: '430vw', top: '50%', width: '60vw', height: '41%' },
]

const STICKY_RATIO = 0.7

export default function Works() {
  const { projects } = useDataContext()
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number>(0)
  const currentX = useRef(0)
  const targetX = useRef(0)
  
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const isTwoOrLess = projects.length <= 2
  const trackVw = isTwoOrLess
    ? (isMobile ? 185 : 112)
    : (isMobile ? 480 : 190)

  const layoutPositions = isTwoOrLess
    ? (isMobile ? TWO_MOBILE_POSITIONS : TWO_DESKTOP_POSITIONS)
    : (isMobile ? FULL_MOBILE_POSITIONS : FULL_DESKTOP_POSITIONS)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return

    const onScroll = () => {
      const sectionTop = section.offsetTop
      const sectionHeight = section.offsetHeight
      const vh = window.innerHeight
      const vw = window.innerWidth
      const currentTrackVw = isTwoOrLess
        ? (vw <= 768 ? 185 : 112)
        : (vw <= 768 ? 480 : 190)

      const stickyHeight = vh * STICKY_RATIO
      const scrollProgress = (window.scrollY - sectionTop) / (sectionHeight - stickyHeight)
      const clamped = Math.max(0, Math.min(1, scrollProgress))
      const maxTranslate = (currentTrackVw / 100) * vw - vw
      targetX.current = clamped * maxTranslate
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    const tick = () => {
      currentX.current = lerp(currentX.current, targetX.current, 0.08)
      if (trackRef.current) {
        trackRef.current.style.transform = `translateX(-${currentX.current}px)`
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const works = projects.map((project, index) => {
    const pos = layoutPositions[index % layoutPositions.length]
    return {
      ...project,
      ...pos,
    }
  })

  return (
    <section className="works" ref={sectionRef} id="work">
      <div className="works__sticky">

        {/* Fixed grid lines */}
        <div className="works__lines" aria-hidden="true">
          <div className="works__hline" style={{ top: 0 }} />
          <div className="works__hline" style={{ top: '33.33%' }} />
          <div className="works__hline" style={{ top: '66.66%' }} />
        </div>

        {/* Section label */}
        <p className="works__label">Selected Work — {projects.length} Featured Projects</p>

        {/* Moving track */}
        <div
          className="works__track"
          ref={trackRef}
          style={{ width: `${trackVw}vw` }}
        >
          {works.map((work) => (
            <Link
              to={`/works/${work.slug}`}
              key={work.slug}
              className="works__item"
              style={{
                left: work.left,
                top: work.top,
                width: work.width,
                height: work.height,
              }}
            >
              <div className="works__item-inner">
                <img
                  src={work.img}
                  alt={work.title}
                  className="works__item-img"
                />
                <div className="works__item-info">
                  <span className="works__item-num">{work.id}</span>
                  <div className="works__item-text">
                    <span className="works__item-title">{work.title}</span>
                    <span className="works__item-cat">{work.category}, {work.year}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}

          {/* End CTA */}
          <div className="works__end" style={{ left: `${trackVw - (isMobile ? 35 : 10)}vw` }}>
            <Link to="/portfolio" className="works__end-link">
              <span className="works__end-text">View</span>
              <span className="works__end-text">Portfolio</span>
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="19.5" stroke="currentColor" />
                <path d="M14 20h12M22 15l5 5-5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>

      </div>
    </section>
  )
}


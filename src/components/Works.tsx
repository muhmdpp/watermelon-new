import { useEffect, useRef } from 'react'
import './Works.css'

interface WorkItem {
  id: string
  title: string
  category: string
  year: string
  img: string
  left: string
  top: string
  width: string
  height: string
}

// All left/width values are 70% of original (vw × 0.7)
// top/height stay as % — auto-scale with the 70vh container
const works: WorkItem[] = [
  // — Page 1 (0–70vw) —
  {
    id: '01', title: 'Fresh Republic', category: 'Brand Identity', year: '2024',
    img: '/work-1.png',
    left: '3vw', top: '9%', width: '15vw', height: '33%',
  },
  {
    id: '02', title: 'Kova Fitness', category: 'Visual System', year: '2024',
    img: '/work-2.png',
    left: '20vw', top: '13%', width: '21vw', height: '52%',
  },
  {
    id: '03', title: 'Arko Hotels', category: 'Brand Experience', year: '2023',
    img: '/work-3.png',
    left: '43vw', top: '7%', width: '15vw', height: '31%',
  },
  {
    id: '04', title: 'Noor Tech', category: 'Identity Design', year: '2023',
    img: '/work-4.png',
    left: '4vw', top: '52%', width: '17vw', height: '36%',
  },
  {
    id: '05', title: 'Bloom Cosmetics', category: 'Brand Identity', year: '2024',
    img: '/work-5.png',
    left: '44vw', top: '46%', width: '16vw', height: '38%',
  },

  // — Page 2 (70–112vw) —
  {
    id: '06', title: 'Vega Architecture', category: 'Brand Strategy', year: '2023',
    img: '/work-6.png',
    left: '64vw', top: '8%', width: '20vw', height: '46%',
  },
  {
    id: '07', title: 'Fresh Republic', category: 'Packaging', year: '2024',
    img: '/work-1.png',
    left: '84vw', top: '50%', width: '14vw', height: '32%',
  },

  // — Page 3 (112–154vw) —
  {
    id: '08', title: 'Kova Fitness', category: 'Motion Design', year: '2024',
    img: '/work-2.png',
    left: '104vw', top: '12%', width: '17.5vw', height: '42%',
  },
  {
    id: '09', title: 'Bloom Cosmetics', category: 'Visual System', year: '2024',
    img: '/work-5.png',
    left: '119vw', top: '54%', width: '13vw', height: '30%',
  },
]

// 220vw × 0.7 = 154vw
const TRACK_VW = 154
// sticky height as fraction of viewport
const STICKY_RATIO = 0.7

export default function Works() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number>(0)
  const currentX = useRef(0)
  const targetX = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return

    const onScroll = () => {
      const sectionTop = section.offsetTop
      const sectionHeight = section.offsetHeight
      const vh = window.innerHeight
      const vw = window.innerWidth

      // Scroll distance = sectionHeight - stickyHeight (70vh)
      const stickyHeight = vh * STICKY_RATIO
      const scrollProgress =
        (window.scrollY - sectionTop) / (sectionHeight - stickyHeight)
      const clamped = Math.max(0, Math.min(1, scrollProgress))
      const maxTranslate = (TRACK_VW / 100) * vw - vw
      targetX.current = clamped * maxTranslate
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    const tick = () => {
      currentX.current = lerp(currentX.current, targetX.current, 0.075)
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

  return (
    <section className="works" ref={sectionRef} id="work">
      <div className="works__sticky">

        {/* Fixed grid lines */}
        <div className="works__lines" aria-hidden="true">
          <div className="works__hline" style={{ top: 0 }} />
          <div className="works__hline" style={{ top: '33.33%' }} />
          <div className="works__hline" style={{ top: '66.66%' }} />
          <div className="works__hline" style={{ top: '100%', marginTop: '-1px' }} />
        </div>

        {/* Section label */}
        <p className="works__label">Selected Work — {works.length} Projects</p>

        {/* Moving track */}
        <div
          className="works__track"
          ref={trackRef}
          style={{ width: `${TRACK_VW}vw` }}
        >
          {works.map((work) => (
            <div
              key={work.id}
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
            </div>
          ))}

          {/* End CTA */}
          <div className="works__end" style={{ left: `${TRACK_VW - 10}vw` }}>
            <a href="#contact" className="works__end-link">
              All Work
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="19.5" stroke="currentColor" />
                <path d="M14 20h12M22 15l5 5-5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>

      </div>
    </section>
  )
}

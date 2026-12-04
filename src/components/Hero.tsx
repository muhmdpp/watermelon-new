import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './Hero.css'

const HERO_WORD = 'watermelon'

// Client logos shown in the strip under the headline
const HERO_CLIENTS = ['aislar', 'orama', 'akonia', 'teacheristic', 'matco', 'suyog']

// Letters rise above the horizon to meet the pointer, then sink back.
const MAX_RISE = 0.34      // how far a letter can rise, in em of the word size
const REACH = 0.55         // pointer influence radius, in em
const SINK_ON_SCROLL = 0.35 // how far the word sinks as the hero scrolls away, in em

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLHeadingElement>(null)
  const letterRefs = useRef<HTMLSpanElement[]>([])
  const sizeRef = useRef(100)

  // Scale the headline so it always spans the full width of the stage
  useEffect(() => {
    const stage = stageRef.current
    const word = wordRef.current
    if (!stage || !word) return

    const fit = () => {
      word.style.fontSize = '100px'
      const w = word.scrollWidth
      if (w > 0) {
        const size = (stage.clientWidth / w) * 100
        sizeRef.current = size
        word.style.fontSize = `${size}px`
        // Show only the top of the letters; the client strip "cuts" the rest
        stage.style.setProperty('--word-size', `${size}px`)
      }
    }

    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [])

  // "Surfacing" letters: spring physics driven by pointer, idle wave and scroll
  useEffect(() => {
    const hero = heroRef.current
    const letters = letterRefs.current
    if (!hero || letters.length === 0) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const n = letters.length
    const pos = new Float32Array(n)   // 0 = resting, 1 = fully risen
    const vel = new Float32Array(n)
    let pointerX: number | null = null
    let lastActive = -Infinity
    let raf = 0
    let visible = true
    const start = performance.now()

    const setPointer = (clientX: number) => {
      pointerX = clientX
      lastActive = performance.now()
    }
    const onPointerMove = (e: PointerEvent) => setPointer(e.clientX)
    const onTouch = (e: TouchEvent) => { if (e.touches[0]) setPointer(e.touches[0].clientX) }
    const onLeave = () => { pointerX = null }

    hero.addEventListener('pointermove', onPointerMove)
    hero.addEventListener('pointerleave', onLeave)
    hero.addEventListener('touchstart', onTouch, { passive: true })
    hero.addEventListener('touchmove', onTouch, { passive: true })
    hero.addEventListener('touchend', onLeave)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(tick)
    })
    io.observe(hero)

    function tick(now: number) {
      raf = 0
      if (!visible) return

      const size = sizeRef.current
      const t = (now - start) / 1000
      const idle = pointerX === null || now - lastActive > 2500
      // Entrance: letters surface one by one during the first second
      const intro = Math.min(1, t / 1.4)
      const heroRect = hero!.getBoundingClientRect()
      const scrolled = Math.min(1, Math.max(0, -heroRect.top / heroRect.height))

      for (let i = 0; i < n; i++) {
        const el = letters[i]
        let target: number
        if (!idle && pointerX !== null) {
          const r = el.getBoundingClientRect()
          const dx = (pointerX - (r.left + r.width / 2)) / (size * REACH)
          target = Math.exp(-dx * dx)
        } else {
          // Gentle travelling wave while nobody is interacting
          const w = Math.sin(t * 1.1 - i * 0.55)
          target = Math.pow(Math.max(0, w), 3) * 0.55
        }
        // Staggered intro: each letter pops fully, then settles to its target
        const introPhase = Math.min(1, Math.max(0, intro * 1.8 - i * 0.08))
        if (introPhase < 1) target = Math.max(target, Math.sin(introPhase * Math.PI))

        vel[i] += (target - pos[i]) * 0.09
        vel[i] *= 0.8
        pos[i] += vel[i]

        const p = Math.max(0, Math.min(1, pos[i]))
        const y = (-pos[i] * MAX_RISE + scrolled * SINK_ON_SCROLL) * size
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`
        el.style.setProperty('--p', p.toFixed(3))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      hero.removeEventListener('pointermove', onPointerMove)
      hero.removeEventListener('pointerleave', onLeave)
      hero.removeEventListener('touchstart', onTouch)
      hero.removeEventListener('touchmove', onTouch)
      hero.removeEventListener('touchend', onLeave)
    }
  }, [])

  return (
    <section className="hero" ref={heroRef} id="hero">
      <img src="/logo-mark.png" alt="" aria-hidden="true" className="hero__mark-bg" />

      <div className="hero__top">
        <span className="hero__eyebrow">
          <span className="hero__eyebrow-dot" />
          Branding &amp; design studio
        </span>
        <span className="hero__eyebrow hero__eyebrow--right">Designing brands that grow</span>
      </div>

      <div className="hero__stage" ref={stageRef}>
        <h1 className="hero__word" ref={wordRef} aria-label="Watermelon Branding">
          {HERO_WORD.split('').map((ch, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="hero__letter"
              ref={(el) => { if (el) letterRefs.current[i] = el }}
            >
              {ch}
            </span>
          ))}
        </h1>
      </div>

      <div className="hero__clients" aria-label="Selected clients">
        {HERO_CLIENTS.map((name) => (
          <img key={name} src={`/brand_logos/${name}.png`} alt={name} className="hero__client" loading="eager" />
        ))}
      </div>

      <div className="hero__bottom">
        <p className="hero__tagline">
          Strategic branding &amp; design<br />
          that makes you impossible to ignore.
        </p>

        <div className="hero__actions">
          <Link to="/#contact" className="hero__btn hero__btn--primary">Start a project</Link>
          <Link to="/portfolio" className="hero__btn">
            <span>View portfolio</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}

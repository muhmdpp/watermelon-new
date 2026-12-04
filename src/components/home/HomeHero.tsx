import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './HomeHero.css'

gsap.registerPlugin(ScrollTrigger)

// Work that cycles inside the inline media pill
const REEL = [
  '/portfolio/emara.jpg',
  '/portfolio/akonia.jpg',
  '/portfolio/orama-travel-brochure.jpg',
  '/portfolio/krispi.jpg',
  '/portfolio/wonderbee.jpg',
  '/portfolio/asli-malabari.jpg',
]

export default function HomeHero() {
  const heroRef = useRef<HTMLElement>(null)
  const mediaRef = useRef<HTMLSpanElement>(null)
  const [frame, setFrame] = useState(0)

  // Cycle the reel
  useEffect(() => {
    const id = setInterval(() => setFrame((f) => (f + 1) % REEL.length), 1800)
    return () => clearInterval(id)
  }, [])

  // Pin the hero and grow the media pill until it fills the screen
  useEffect(() => {
    const hero = heroRef.current
    const media = mediaRef.current
    if (!hero || !media) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const rel = () => {
        const h = hero.getBoundingClientRect()
        const m = media.getBoundingClientRect()
        return { h, m, cx: m.left - h.left + m.width / 2, cy: m.top - h.top + m.height / 2 }
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '+=110%',
          scrub: 0.6,
          pin: true,
          invalidateOnRefresh: true,
        },
      })

      tl.to('.home-hero__word, .home-hero__sticker, .home-hero__foot', {
        opacity: 0,
        y: (i) => (i % 2 ? 60 : -60),
        ease: 'power1.in',
        duration: 0.5,
      }, 0)
        .to(media, {
          x: () => { const r = rel(); return r.h.width / 2 - r.cx },
          y: () => { const r = rel(); return window.innerHeight / 2 - r.cy },
          scale: () => {
            const { m, h } = rel()
            return Math.max(h.width / m.width, window.innerHeight / m.height) * 1.02
          },
          borderRadius: 0,
          ease: 'power2.inOut',
          duration: 1,
        }, 0)
        .to('.home-hero__reveal', { opacity: 1, y: 0, duration: 0.3 }, 0.7)
    }, hero)

    return () => ctx.revert()
  }, [])

  return (
    <section className="home-hero" ref={heroRef} id="hero">
      <h1 className="home-hero__title" aria-label="Designing brands that grow">
        <span className="home-hero__line home-hero__line--1">
          <span className="home-hero__word">Designing</span>
          <img src="/logo-mark.png" alt="" className="home-hero__sticker" />
        </span>

        <span className="home-hero__line home-hero__line--2">
          <span className="home-hero__media" ref={mediaRef} aria-hidden="true">
            {REEL.map((src, i) => (
              <img key={src} src={src} alt="" className={i === frame ? 'is-active' : ''} />
            ))}
          </span>
          <span className="home-hero__word">brands</span>
        </span>

        <span className="home-hero__line home-hero__line--3">
          <span className="home-hero__word">
            that grow<span className="home-hero__dot" />
          </span>
        </span>
      </h1>

      <div className="home-hero__foot">
        <p className="home-hero__intro">
          Strategy, identity and digital for ambitious brands. No fluff. No fleeting trends. Just design that earns its place.
        </p>
        <span className="home-hero__scroll">
          Keep scrolling, it gets juicier
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 3v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>

      <div className="home-hero__reveal" aria-hidden="true">
        <span>Selected work</span>
        <strong>Brands we helped grow</strong>
      </div>
    </section>
  )
}

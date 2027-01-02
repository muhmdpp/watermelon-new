import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './HomeHero.css'

gsap.registerPlugin(ScrollTrigger)

// Work that cycles inside the inline media pill, each with the colour around its edge
const REEL = [
  { src: '/portfolio/cards/emara-reel.webp', width: 1400, paper: '#101a3f' },
  { src: '/portfolio/cards/rajab.webp', width: 1080, paper: '#36447a' },
  { src: '/portfolio/cards/orama-travel-brochure.webp', width: 1500, paper: '#052f6c' },
  { src: '/portfolio/cards/krispi.webp', width: 1500, paper: '#dc2434' },
  { src: '/portfolio/cards/wonderbee.webp', width: 1500, paper: '#22386f' },
  { src: '/portfolio/cards/asli-malabari.webp', width: 1500, paper: '#4d0a0f' },
]

// Read from the clock, so both copies of the hero always show the same picture
const reelFrame = () => Math.floor(Date.now() / 1800) % REEL.length

/** copy: the same hero shown on the iMac in the film. It never pins, and is hidden from screen readers */
export default function HomeHero({ copy = false }: { copy?: boolean }) {
  const heroRef = useRef<HTMLElement>(null)
  const mediaRef = useRef<HTMLSpanElement>(null)
  const [frame, setFrame] = useState(reelFrame)

  // Cycle the reel
  useEffect(() => {
    const id = setInterval(() => setFrame(reelFrame()), 100)
    return () => clearInterval(id)
  }, [])

  // Turn the logo in step with the other copy, so nothing jumps when the film hands over
  useEffect(() => {
    heroRef.current?.querySelector('.home-hero__sticker')?.getAnimations().forEach((a) => { a.startTime = 0 })
  }, [])

  // Pin the hero and grow the media pill until it fills the screen
  useEffect(() => {
    const hero = heroRef.current
    const media = mediaRef.current
    if (!hero || !media || copy) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Where the pill sits inside the hero
      const pill = () => {
        const h = hero.getBoundingClientRect()
        const m = media.getBoundingClientRect()
        return { h, m, left: m.left - h.left, top: m.top - h.top }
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
        // Grows by real size, not scale, so the picture stays sharp and refits itself to the screen
        .fromTo('.home-hero__reel', {
          left: 0,
          top: 0,
          width: () => pill().m.width,
          height: () => pill().m.height,
        }, {
          left: () => -pill().left,
          top: () => -pill().top,
          width: () => pill().h.width,
          height: () => pill().h.height,
          borderRadius: 0,
          ease: 'power2.inOut',
          duration: 1,
        }, 0)
        .to('.home-hero__reveal', { opacity: 1, y: 0, duration: 0.3 }, 0.7)
    }, hero)

    return () => ctx.revert()
  }, [copy])

  const Title = copy ? 'div' : 'h1'

  return (
    <section className={`home-hero${copy ? ' home-hero--copy' : ''}`} ref={heroRef} aria-hidden={copy || undefined}>
      <Title className="home-hero__title" aria-label="Fresh to the core.">
        <span className="home-hero__line home-hero__line--1">
          <span className="home-hero__word">Fresh</span>
          <img src="/logo-mark-small.webp" alt="" className="home-hero__sticker" />
        </span>

        <span className="home-hero__line home-hero__line--2">
          <span className="home-hero__media" ref={mediaRef} aria-hidden="true">
            <span className="home-hero__reel">
              {REEL.map(({ src, width, paper }, i) => (
                <span key={src} className={`home-hero__slide${i === frame ? ' is-active' : (i + 1) % REEL.length === frame ? ' is-last' : ''}`} style={{ background: paper }}>
                  <img src={src} srcSet={`${src.replace('.webp', '-s.webp')} 900w, ${src} ${width}w`} sizes="(max-width: 700px) 75vw, 100vw" alt="" decoding="async" fetchPriority="low" />
                </span>
              ))}
            </span>
          </span>
          <span className="home-hero__word">to the</span>
        </span>

        <span className="home-hero__line home-hero__line--3">
          <span className="home-hero__word">
            core<span className="home-hero__dot" />
          </span>
        </span>
      </Title>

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
        <strong>Brands we helped grow</strong>
      </div>
    </section>
  )
}

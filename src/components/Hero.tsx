import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Hero.css'

gsap.registerPlugin(ScrollTrigger)

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const imageWrapRef = useRef<HTMLSpanElement>(null)
  const inlineImgRef = useRef<HTMLImageElement>(null)
  const fullscreenWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const hero = heroRef.current
    const fullscreenWrap = fullscreenWrapRef.current
    const imageWrap = imageWrapRef.current
    const inlineImg = inlineImgRef.current
    const container = containerRef.current
    const text = textRef.current

    if (!hero || !fullscreenWrap || !imageWrap || !inlineImg || !container || !text) return

    // Auto-fit function for full-bleed headline text
    const fitText = () => {
      text.style.fontSize = '100px'
      const scale = container.clientWidth / text.scrollWidth
      text.style.fontSize = `${100 * scale}px`
    }

    fitText()
    window.addEventListener('resize', fitText)

    const ctx = gsap.context(() => {
      // Initially hide the inline image (fullscreen overlay is visible first)
      gsap.set(inlineImg, { opacity: 0 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '+=1600',
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: () => {
            fitText()
          }
        }
      })

      // PHASE 1: Shrink full-screen overlay image into the inline headline slot
      tl.to(fullscreenWrap, {
        top: () => {
          const rect = imageWrap.getBoundingClientRect()
          return rect.top
        },
        left: () => {
          const rect = imageWrap.getBoundingClientRect()
          return rect.left
        },
        width: () => {
          const rect = imageWrap.getBoundingClientRect()
          return rect.width
        },
        height: () => {
          const rect = imageWrap.getBoundingClientRect()
          return rect.height
        },
        borderRadius: '6px',
        ease: 'power2.inOut',
        duration: 1,
      })

      // Seamless cross-fade from fullscreen overlay element to inline img
      tl.to(fullscreenWrap, {
        opacity: 0,
        duration: 0.15,
      })
      .to(inlineImg, {
        opacity: 1,
        duration: 0.15,
      }, '<')

      // PHASE 2: Collapse the image wrapper width & gap to 0
      // so "Watermelon" and "Branding" come together with standard word spacing!
      tl.to(imageWrap, {
        width: 0,
        minWidth: 0,
        margin: 0,
        opacity: 0,
        scale: 0,
        ease: 'power2.inOut',
        duration: 1,
      })

    }, heroRef)

    return () => {
      window.removeEventListener('resize', fitText)
      ctx.revert()
    }
  }, [])

  return (
    <section className="hero" ref={heroRef} id="hero">
      {/* Full-screen Overlay Image (active on initial page load) */}
      <div className="hero__fullscreen-wrap" ref={fullscreenWrapRef}>
        <img
          src="/hero-img.png"
          alt="Watermelon Hero Visual"
          className="hero__fullscreen-img"
        />
      </div>

      {/* Full-bleed headline */}
      <div className="hero__text-container" ref={containerRef}>
        <div className="hero__text" ref={textRef}>
          <span className="hero__word">Watermelon</span>
          <span className="hero__image-wrap" ref={imageWrapRef} aria-hidden="true">
            <img
              src="/hero-img.png"
              alt="Branding visual"
              className="hero__inline-img"
              ref={inlineImgRef}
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
          <Link to="/works" className="hero__cta">
            <span>View Our Work</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  )
}

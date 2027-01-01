import { useEffect, useRef, useState } from 'react'
import HomeHero from './HomeHero'
import { Room, type Quad } from './room'
import { spinLogo } from './spinLogo'
import './WindowHero.css'

// The opening picture, shown before the room is drawn live
const WIDE = '/hero/wide'
const TALL = '/hero/tall'
const TALL_QUERY = '(max-aspect-ratio: 4/5)'

// The camera arrives a little before the track ends, so the page is still when the real one takes over
const ARRIVE = 0.96

// How long the logo may hold the page while the room downloads. After that the page opens on the still picture
const WAIT = 15000

const clamp = (n: number) => Math.min(1, Math.max(0, n))

type Connection = { saveData?: boolean; effectiveType?: string }

/** Visitors who asked for less motion or less data get the opening picture, with a button that plays the move */
function wantsStill() {
  const c = (navigator as Navigator & { connection?: Connection }).connection
  return matchMedia('(prefers-reduced-motion: reduce)').matches
    || Boolean(c?.saveData) || /2g/.test(c?.effectiveType ?? '')
}

/** 3x3 matrix (row by row) that carries the unit square onto four corners */
function squareTo(q: Quad) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const sx = x0 - x1 + x2 - x3
  const sy = y0 - y1 + y2 - y3
  const d = (x1 - x2) * (y3 - y2) - (x3 - x2) * (y1 - y2)
  const g = (sx * (y3 - y2) - (x3 - x2) * sy) / d
  const h = ((x1 - x2) * sy - sx * (y1 - y2)) / d
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1]
}

function invert(m: number[]) {
  const [a, b, c, d, e, f, g, h, i] = m
  return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d]
}

const times = (a: number[], b: number[]) =>
  a.map((_, k) => [0, 1, 2].reduce((sum, n) => sum + a[Math.floor(k / 3) * 3 + n] * b[n * 3 + (k % 3)], 0))

/** Opens the home page: through the window, round the room and into the iMac, which shows HomeHero.
    The real HomeHero sits right behind the last frame and takes over from there. */
export default function WindowHero() {
  const trackRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLCanvasElement>(null)
  const [asked, setAsked] = useState(false) // they pressed Play intro
  const [offer, setOffer] = useState(false)
  const [run, setRun] = useState(0) // starts the room again if the phone took its graphics memory back

  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    const stage = stageRef.current
    const page = pageRef.current
    if (!track || !canvas || !stage || !page) return
    const still = (why: unknown) => {
      track.classList.remove('is-live')
      track.classList.add('whero--still')
      track.dataset.why = String(why) // for finding out what a visitor's device lacks
    }
    if (wantsStill() && !asked) {
      still('less motion or data')
      setOffer(true)
      return
    }
    track.classList.remove('whero--still')
    track.classList.add('is-live')
    setOffer(false)

    let room: Room
    try {
      room = new Room(canvas)
    } catch (e) {
      still(e)
      return
    }
    const begun = performance.now()
    let drawn = NaN
    let waiting = true
    let gone = false
    let end: Quad | null = null // the iMac as the camera arrives

    const stopLogo = logoRef.current ? spinLogo(logoRef.current) : () => {}
    // The page holds still behind the logo, unless the visitor is already further down
    const hold = (on: boolean) => {
      waiting = on
      track.classList.toggle('is-ready', !on)
      document.documentElement.classList.toggle('film-loading', on)
      if (!on) setTimeout(() => stopLogo(true), 800) // once it has faded
    }

    const resize = () => {
      if (!room.resize() && end) return
      end = room.quad(1)
      drawn = NaN
    }

    // Lays the page on the iMac: where the camera arrives it fills the stage, before that it follows the screen
    const place = (p: number) => {
      const quad = p < 1 ? room.quad(p) : end
      const inView = quad && end
        && quad.some(([x]) => x > -20) && quad.some(([x]) => x < stage.clientWidth + 20)
      // Until the iMac comes into view the page waits, already painted, behind the room.
      // Painting it at that moment stopped the picture for a third of a second
      page.style.zIndex = inView ? '0' : '-1'
      if (!inView) {
        page.style.transform = 'none'
        return
      }
      const [a, b, c, d, e, f, g, h, k] = times(squareTo(quad), invert(squareTo(end!))).map((v, _, m) => v / m[8])
      page.style.transform = p >= 1 ? 'none' : `matrix3d(${[a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, c, f, 0, k].map((v) => v.toFixed(9)).join()})`
    }

    const target = () => clamp(-track.getBoundingClientRect().top / (track.offsetHeight - stage.offsetHeight))
    let p = target()
    let raf = 0
    let before = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - before) / 1000)
      before = now
      const along = target()
      const t = clamp(along / ARRIVE)
      stage.style.visibility = along >= 1 ? 'hidden' : ''
      p = Math.abs(t - p) < 0.0004 ? t : p + (t - p) * (1 - Math.exp(-dt * 14))
      if (waiting && (room.ready || now - begun > WAIT || along > 0.1)) hold(false)
      if (room.ready && p !== drawn && along < 1) {
        room.draw(p)
        place(p)
        canvas.style.visibility = 'inherit'
        drawn = p
      }
      if (headRef.current) {
        headRef.current.style.opacity = String(1 - clamp((p - 0.05) / 0.1))
        headRef.current.style.transform = `translateX(${-p * 60}vw)`
      }
      if (skipRef.current) skipRef.current.hidden = p > 0.85 || along >= 1
      raf = requestAnimationFrame(tick)
    }

    hold(window.scrollY < 10 && !window.location.hash)
    resize()
    room.open(matchMedia('(max-width: 900px)').matches).catch((e) => {
      if (gone) return
      hold(false)
      still(e)
    })
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    // Phones ignore the page's scroll lock, so a swipe would pass the room before it has loaded
    const swipe = (e: TouchEvent) => { if (waiting && e.cancelable) e.preventDefault() }
    window.addEventListener('touchmove', swipe, { passive: false })
    const lost = (e: Event) => {
      e.preventDefault()
      canvas.style.visibility = ''
    }
    const back = () => setRun((r) => r + 1)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', back)
    return () => {
      gone = true
      room.close()
      stopLogo()
      document.documentElement.classList.remove('film-loading')
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('touchmove', swipe)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', back)
    }
  }, [asked, run])

  const skip = () => {
    const track = trackRef.current
    const stage = stageRef.current
    if (track && stage) window.scrollTo({ top: track.offsetTop + track.offsetHeight - stage.offsetHeight, behavior: 'instant' })
  }

  return (
    <>
    <section className="whero" ref={trackRef} id="hero">
      <div className="whero__stage" ref={stageRef}>
        <picture>
          <source media={TALL_QUERY} srcSet={`${TALL}/0000.webp`} />
          <img src={`${WIDE}/0000.webp`} alt="" className="whero__first" fetchPriority="high" />
        </picture>
        <canvas ref={canvasRef} className="whero__canvas" aria-hidden="true" />
        <div className="whero__page" ref={pageRef} aria-hidden="true">
          <HomeHero copy />
        </div>
        <div className="whero__head" ref={headRef}>
          <p>Fresh to<br />the core.</p>
        </div>
        <button type="button" ref={skipRef} className="whero__skip" onClick={skip}>Skip intro</button>
        {offer && <button type="button" className="whero__play" onClick={() => setAsked(true)}>Play intro</button>}
        <div className="whero__loader" aria-hidden="true">
          <canvas ref={logoRef} className="whero__logo" />
        </div>
      </div>
    </section>
    <div className="whero-after">
      <HomeHero />
    </div>
    </>
  )
}

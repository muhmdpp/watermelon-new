import { useEffect, useRef } from 'react'
import './WindowHero.css'

// Rendered from blender/room.py and packed with blender/pack.py
const WIDE = { dir: '/hero/wide', count: 160 }
const TALL = { dir: '/hero/tall', count: 120 }
const TALL_QUERY = '(max-aspect-ratio: 4/5)'

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const src = (dir: string, i: number) => `${dir}/${String(i).padStart(4, '0')}.webp`

type Connection = { saveData?: boolean; effectiveType?: string }

/** Visitors who asked for less motion or less data get the opening picture only */
function wantsStill() {
  const c = (navigator as Navigator & { connection?: Connection }).connection
  return matchMedia('(prefers-reduced-motion: reduce)').matches
    || Boolean(c?.saveData) || /2g/.test(c?.effectiveType ?? '')
}

/** Coarse frames first, then the gaps, so an early scroll already has something to show */
function loadOrder(count: number) {
  const order: number[] = []
  const seen = new Set<number>()
  for (const step of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < count; i += step) {
      if (!seen.has(i)) {
        seen.add(i)
        order.push(i)
      }
    }
  }
  return order
}

export default function WindowHero() {
  const trackRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const grainRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!track || !canvas || !ctx) return
    if (wantsStill()) {
      track.classList.add('whero--still')
      return
    }

    const tallQuery = matchMedia(TALL_QUERY)
    let set = tallQuery.matches ? TALL : WIDE
    let frames: (HTMLImageElement | undefined)[] = []
    let run = 0 // changes when the phone is turned, which cancels the old downloads
    let drawn = -1

    const load = () => {
      const mine = ++run
      const queue = loadOrder(set.count)
      const { dir } = set
      frames = []
      drawn = -1
      const next = () => {
        const i = queue.shift()
        if (i === undefined || mine !== run) return
        const img = new Image()
        img.src = src(dir, i)
        img.decode().then(() => {
          if (mine === run) {
            frames[i] = img
            drawn = -1
          }
        }).catch(() => {}).finally(next)
      }
      for (let k = 0; k < 6; k++) next()
    }

    const nearest = (i: number) => {
      for (let d = 0; d < set.count; d++) {
        if (frames[i - d]) return i - d
        if (frames[i + d]) return i + d
      }
      return -1
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2)
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
      drawn = -1
    }

    const draw = (i: number) => {
      const img = frames[i]
      if (!img) return
      const s = Math.max(canvas.width / img.width, canvas.height / img.height)
      const w = img.width * s
      const h = img.height * s
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h)
    }

    const target = () => clamp(-track.getBoundingClientRect().top / (track.offsetHeight - window.innerHeight))
    let p = target()
    let raf = 0
    let before = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - before) / 1000)
      before = now
      const t = target()
      p = Math.abs(t - p) < 0.0004 ? t : p + (t - p) * (1 - Math.exp(-dt * 14))
      const i = nearest(Math.round(p * (set.count - 1)))
      if (i >= 0 && i !== drawn) {
        draw(i)
        drawn = i
      }
      if (headRef.current) {
        headRef.current.style.opacity = String(1 - clamp((p - 0.05) / 0.1))
        headRef.current.style.transform = `translateX(${-p * 60}vw)`
      }
      // Gone by the end, so the last frame is the exact brand lime
      if (grainRef.current) grainRef.current.style.opacity = String(0.16 * (1 - clamp((p - 0.86) / 0.1)))
      if (skipRef.current) skipRef.current.hidden = p > 0.85
      raf = requestAnimationFrame(tick)
    }

    const onTurn = () => {
      set = tallQuery.matches ? TALL : WIDE
      load()
    }
    resize()
    load()
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    tallQuery.addEventListener('change', onTurn)
    return () => {
      run++
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      tallQuery.removeEventListener('change', onTurn)
    }
  }, [])

  const skip = () => {
    const track = trackRef.current
    if (track) window.scrollTo({ top: track.offsetTop + track.offsetHeight, behavior: 'instant' })
  }

  return (
    <section className="whero" ref={trackRef} id="hero">
      <div className="whero__stage">
        <picture>
          <source media={TALL_QUERY} srcSet={src(TALL.dir, 0)} />
          <img src={src(WIDE.dir, 0)} alt="" className="whero__first" fetchPriority="high" />
        </picture>
        <canvas ref={canvasRef} className="whero__canvas" aria-hidden="true" />
        <div className="whero__grain" ref={grainRef} aria-hidden="true" />
        <div className="whero__head" ref={headRef}>
          <h1>Fresh to<br />the core.</h1>
        </div>
        <button type="button" ref={skipRef} className="whero__skip" onClick={skip}>Skip intro</button>
      </div>
    </section>
  )
}

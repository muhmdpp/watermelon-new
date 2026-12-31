import { useEffect, useRef } from 'react'
import HomeHero from './HomeHero'
import './WindowHero.css'

// Rendered from blender/room.py and packed with blender/pack.py
const WIDE = { dir: '/hero/wide', count: 160 }
const TALL = { dir: '/hero/tall', count: 120 }
const TALL_QUERY = '(max-aspect-ratio: 4/5)'

// The camera arrives a little before the track ends, so the page is still when the real one takes over
const ARRIVE = 0.96

type Quad = [number, number][] // screen corners TL TR BR BL, as fractions of the frame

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
  const grainRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const stage = stageRef.current
    const page = pageRef.current
    if (!track || !canvas || !ctx || !stage || !page) return
    if (wantsStill()) {
      track.classList.add('whero--still')
      return
    }

    const tallQuery = matchMedia(TALL_QUERY)
    let set = tallQuery.matches ? TALL : WIDE
    let frames: (HTMLImageElement | undefined)[] = []
    let run = 0 // changes when the phone is turned, which cancels the old downloads
    let drawn = -1
    let quads: (Quad | null)[] = []

    const load = () => {
      const mine = ++run
      const queue = loadOrder(set.count)
      const { dir } = set
      frames = []
      quads = []
      drawn = -1
      fetch(`${dir}/screen.json`).then((r) => r.json()).then((q) => {
        if (mine === run) {
          quads = q
          drawn = -1
        }
      }).catch(() => {})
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
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      // A phone's browser bar fires this while scrolling; setting the size again would blank the picture
      if (canvas.width === w && canvas.height === h) return
      canvas.width = w
      canvas.height = h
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

    // Lays the page on the iMac: where it sits on the screen is fixed by the last frame, where it fills the stage
    const place = (i: number) => {
      const img = frames[i]
      const quad = quads[i]
      const end = quads[set.count - 1]
      const W = stage.clientWidth
      const H = stage.clientHeight
      let m: number[] | null = null
      if (img && quad && end) {
        const s = Math.max(W / img.width, H / img.height)
        const onStage = (q: Quad) => squareTo(q.map(([x, y]) => [
          (W - img.width * s) / 2 + x * img.width * s, (H - img.height * s) / 2 + y * img.height * s,
        ]))
        if (quad.some(([x]) => x > 0)) m = times(onStage(quad), invert(onStage(end)))
      }
      page.style.visibility = m ? 'inherit' : 'hidden' // inherit, so it goes when the stage does
      if (m) {
        const [a, b, c, d, e, f, g, h, k] = m.map((v) => v / m[8])
        page.style.transform = i === set.count - 1 ? 'none' : `matrix3d(${[a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, c, f, 0, k].map((v) => v.toFixed(9)).join()})`
      }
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
      const i = nearest(Math.round(p * (set.count - 1)))
      if (i >= 0 && i !== drawn) {
        draw(i)
        place(i)
        drawn = i
      }
      if (headRef.current) {
        headRef.current.style.opacity = String(1 - clamp((p - 0.05) / 0.1))
        headRef.current.style.transform = `translateX(${-p * 60}vw)`
      }
      // Gone by the end, so the last frame is the exact page colour
      if (grainRef.current) grainRef.current.style.opacity = String(0.16 * (1 - clamp((p - 0.86) / 0.1)))
      if (skipRef.current) skipRef.current.hidden = p > 0.85 || along >= 1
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
    const stage = stageRef.current
    if (track && stage) window.scrollTo({ top: track.offsetTop + track.offsetHeight - stage.offsetHeight, behavior: 'instant' })
  }

  return (
    <>
    <section className="whero" ref={trackRef} id="hero">
      <div className="whero__stage" ref={stageRef}>
        <picture>
          <source media={TALL_QUERY} srcSet={src(TALL.dir, 0)} />
          <img src={src(WIDE.dir, 0)} alt="" className="whero__first" fetchPriority="high" />
        </picture>
        <canvas ref={canvasRef} className="whero__canvas" aria-hidden="true" />
        <div className="whero__page" ref={pageRef} aria-hidden="true">
          <HomeHero copy />
        </div>
        <div className="whero__grain" ref={grainRef} aria-hidden="true" />
        <div className="whero__head" ref={headRef}>
          <p>Fresh to<br />the core.</p>
        </div>
        <button type="button" ref={skipRef} className="whero__skip" onClick={skip}>Skip intro</button>
      </div>
    </section>
    <div className="whero-after">
      <HomeHero />
    </div>
    </>
  )
}

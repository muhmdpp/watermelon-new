import { useEffect, useRef, useState } from 'react'
import StatsPinned from '../../components/home/StatsPinned'
import { createRoom } from './roomScene'
import './WindowPrototype.css'

// Test page for the "through the window, into the iMac" hero. Not linked from the site.
const STAGES: [number, string][] = [
  [0, 'Outside'],
  [0.2, 'Through the window'],
  [0.36, 'Turning around'],
  [0.7, 'Facing the iMac'],
  [0.84, 'Into the screen'],
]
const clamp = (n: number) => Math.min(1, Math.max(0, n))

export default function WindowPrototype() {
  const trackRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const limeRef = useRef<HTMLDivElement>(null)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const track = trackRef.current
    const canvas = canvasRef.current
    if (!track || !canvas) return
    const room = createRoom(canvas)
    room.fit()

    const target = () => clamp(-track.getBoundingClientRect().top / (track.offsetHeight - window.innerHeight))
    let p = target()
    let last = -1
    let frame = 0
    let before = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - before) / 1000)
      before = now
      const t = target()
      // Ease towards the scroll position so wheel steps feel like one move
      p = Math.abs(t - p) < 0.0004 ? t : p + (t - p) * (1 - Math.exp(-dt * 7))
      if (p !== last) {
        last = p
        room.render(p)
        if (headRef.current) {
          headRef.current.style.opacity = String(1 - clamp((p - 0.06) / 0.1))
          headRef.current.style.transform = `translateX(${-p * 60}vw)`
        }
        if (limeRef.current) limeRef.current.style.opacity = String(clamp((p - 0.95) / 0.05))
        setPct(Math.round(p * 100))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const onResize = () => {
      room.fit()
      last = -1
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      room.dispose()
    }
  }, [])

  const stage = STAGES.filter(([from]) => pct / 100 >= from).at(-1)?.[1]

  return (
    <main>
      <section className="wproto" ref={trackRef}>
        <div className="wproto__stage">
          <canvas ref={canvasRef} className="wproto__canvas" />
          <div className="wproto__head" ref={headRef}>
            <img src="/logo-full-light.png" alt="Watermelon Branding" className="wproto__logo" />
            <h1>Fresh to<br />the core.</h1>
          </div>
          <div className="wproto__lime" ref={limeRef} />
          <p className="wproto__hud">{stage} · {pct}%</p>
        </div>
      </section>
      <StatsPinned />
    </main>
  )
}

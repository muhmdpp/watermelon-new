import { useEffect, useRef } from 'react'
import './SurfacingWord.css'

interface SurfacingWordProps {
  word?: string
  /** Element whose pointer movement drives the letters (defaults to the word's own stage). */
  areaRef?: React.RefObject<HTMLElement | null>
  className?: string
}

// Letters rise above a horizon to meet the pointer, then sink back.
const MAX_RISE = 0.34 // how far a letter can rise, in em of the word size
const REACH = 0.55    // pointer influence radius, in em

/**
 * A full-width wordmark cropped at its middle. Letters "surface" toward the
 * pointer (or touch) and turn lime; when idle, a slow wave rolls through them.
 */
export default function SurfacingWord({ word = 'watermelon', areaRef, className = '' }: SurfacingWordProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const letterRefs = useRef<HTMLSpanElement[]>([])
  const sizeRef = useRef(100)

  // Scale the word so it always spans the full width of its stage
  useEffect(() => {
    const stage = stageRef.current
    const el = wordRef.current
    if (!stage || !el) return

    const fit = () => {
      el.style.fontSize = '100px'
      const w = el.scrollWidth
      if (w > 0) {
        const size = (stage.clientWidth / w) * 100
        sizeRef.current = size
        el.style.fontSize = `${size}px`
        stage.style.setProperty('--word-size', `${size}px`)
      }
    }

    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [])

  // Spring physics driven by pointer / touch, with an idle wave
  useEffect(() => {
    const area = areaRef?.current ?? stageRef.current
    const letters = letterRefs.current
    if (!area || letters.length === 0) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const n = letters.length
    const pos = new Float32Array(n) // 0 = resting, 1 = fully risen
    const vel = new Float32Array(n)
    let pointerX: number | null = null
    let lastActive = -Infinity
    let raf = 0
    let visible = false
    let start = -1

    const setPointer = (clientX: number) => {
      pointerX = clientX
      lastActive = performance.now()
    }
    const onPointerMove = (e: PointerEvent) => setPointer(e.clientX)
    const onTouch = (e: TouchEvent) => { if (e.touches[0]) setPointer(e.touches[0].clientX) }
    const onLeave = () => { pointerX = null }

    area.addEventListener('pointermove', onPointerMove)
    area.addEventListener('pointerleave', onLeave)
    area.addEventListener('touchstart', onTouch, { passive: true })
    area.addEventListener('touchmove', onTouch, { passive: true })
    area.addEventListener('touchend', onLeave)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(tick)
    })
    io.observe(stageRef.current!)

    function tick(now: number) {
      raf = 0
      if (!visible) return
      if (start < 0) start = now // intro plays the first time it comes into view

      const size = sizeRef.current
      const t = (now - start) / 1000
      const idle = pointerX === null || now - lastActive > 2500
      const intro = Math.min(1, t / 1.4)

      for (let i = 0; i < n; i++) {
        const el = letters[i]
        let target: number
        if (!idle && pointerX !== null) {
          const r = el.getBoundingClientRect()
          const dx = (pointerX - (r.left + r.width / 2)) / (size * REACH)
          target = Math.exp(-dx * dx)
        } else {
          const w = Math.sin(t * 1.1 - i * 0.55)
          target = Math.pow(Math.max(0, w), 3) * 0.55
        }
        const introPhase = Math.min(1, Math.max(0, intro * 1.8 - i * 0.08))
        if (introPhase < 1) target = Math.max(target, Math.sin(introPhase * Math.PI))

        vel[i] += (target - pos[i]) * 0.09
        vel[i] *= 0.8
        pos[i] += vel[i]

        const p = Math.max(0, Math.min(1, pos[i]))
        el.style.transform = `translate3d(0, ${(-pos[i] * MAX_RISE * size).toFixed(2)}px, 0)`
        el.style.setProperty('--p', p.toFixed(3))
      }
      raf = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      area.removeEventListener('pointermove', onPointerMove)
      area.removeEventListener('pointerleave', onLeave)
      area.removeEventListener('touchstart', onTouch)
      area.removeEventListener('touchmove', onTouch)
      area.removeEventListener('touchend', onLeave)
    }
  }, [areaRef])

  return (
    <div className={`surfacing ${className}`} ref={stageRef}>
      <span className="surfacing__word" ref={wordRef} aria-label={word} role="img">
        {word.split('').map((ch, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="surfacing__letter"
            ref={(el) => { if (el) letterRefs.current[i] = el }}
          >
            {ch}
          </span>
        ))}
      </span>
    </div>
  )
}

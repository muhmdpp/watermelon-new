import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './StatsPinned.css'

gsap.registerPlugin(ScrollTrigger)

const STATS = [
  { label: 'Years', value: '06', note: 'Building brands since 2020, one disciplined system at a time.', img: '/office.png' },
  { label: 'Clients', value: '50+', note: 'Founders and teams who trusted us with their name.', img: '/portfolio/akonia.jpg' },
  { label: 'Projects', value: '100+', note: 'Identities, brochures, reports and websites shipped.', img: '/portfolio/orama-travel-brochure.jpg' },
  { label: 'Countries', value: '5+', note: 'Clients across India, the UAE, Qatar, Malaysia and China.', img: '/portfolio/emara.jpg' },
  { label: 'Rating', value: '4.9★', note: 'What clients say once the work is out in the world.', img: '/portfolio/wonderbee.jpg' },
]

export default function StatsPinned() {
  const sectionRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${window.innerHeight * (STATS.length - 1) * 0.6}`,
        pin: true,
        onUpdate: (self) => {
          const i = Math.min(STATS.length - 1, Math.floor(self.progress * STATS.length))
          setActive(i)
        },
      })
    }, section)
    return () => ctx.revert()
  }, [])

  const prev = STATS[active - 1]
  const next = STATS[active + 1]

  return (
    <section className="stats" ref={sectionRef} aria-label="What we've built so far">
      <div className="stats__stripe" aria-hidden="true">
        <span /><span /><span /><span />
      </div>

      <span className="wm-eyebrow stats__eyebrow">What we've built so far</span>

      <div className="stats__row">
        <div className="stats__labels">
          {STATS.map((s, i) => (
            <span key={s.label} className={`stats__label${i === active ? ' is-active' : ''}`}>{s.label}</span>
          ))}
        </div>

        <div className="stats__center">
          <span className="stats__ghost stats__ghost--prev" aria-hidden="true">{prev?.value ?? ''}</span>

          <div className="stats__card">
            {STATS.map((s, i) => (
              <img key={s.img} src={s.img} alt="" className={i === active ? 'is-active' : ''} />
            ))}
            <span className="stats__value" key={active}>{STATS[active].value}</span>
          </div>

          <span className="stats__ghost stats__ghost--next" aria-hidden="true">{next?.value ?? ''}</span>
        </div>

        <p className="stats__note" key={`n${active}`}>{STATS[active].note}</p>
      </div>

      <div className="stats__progress" aria-hidden="true">
        {STATS.map((s, i) => (
          <span key={s.label} className={i <= active ? 'is-done' : ''} />
        ))}
      </div>
    </section>
  )
}

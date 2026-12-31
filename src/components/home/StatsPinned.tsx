import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { YearsIcon, ClientsIcon, ProjectsIcon, CountriesIcon, RatingIcon } from './BrandIcons'
import './StatsPinned.css'

gsap.registerPlugin(ScrollTrigger)

const STATS = [
  { label: 'Years', value: '06', note: 'We opened in 2020 with one idea: design should earn its place. We have built brands that way ever since, from the first strategy talk to the final file.', icon: YearsIcon, color: '#1E8FFF' },
  { label: 'Clients', value: '50+', note: 'Restaurants, logistics companies, travel agencies, schools and government departments have all trusted us with what matters most: their name.', icon: ClientsIcon, color: '#8AFF24' },
  { label: 'Projects', value: '100+', note: 'Logos and full identities, brochures and annual reports, websites and campaigns. Different sizes, different industries, the same care in every one.', icon: ProjectsIcon, color: '#FF5A36' },
  { label: 'Countries', value: '5+', note: 'Our clients are in India, the UAE, Qatar, Malaysia and China. We design across scripts and cultures, so a brand feels at home wherever it goes.', icon: CountriesIcon, color: '#8B5CF6' },
  { label: 'Rating', value: '4.9', note: 'The average score from our clients, given once the work is out in the world and doing its job. Of all the numbers here, this one matters most to us.', icon: RatingIcon, color: '#FFC531' },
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

      <div className="stats__row">
        <div className="stats__labels">
          {STATS.map((s, i) => (
            <span key={s.label} className={`stats__label${i === active ? ' is-active' : ''}`}>{s.label}</span>
          ))}
        </div>

        <div className="stats__center">
          <span className="stats__ghost stats__ghost--prev" aria-hidden="true">{prev?.value ?? ''}</span>

          <div className="stats__card" style={{ background: STATS[active].color }}>
            {STATS.map(({ label, icon: Icon }, i) => (
              <span key={label} className={`stats__icon${i === active ? ' is-active' : ''}`}><Icon color="#0D0D0D" /></span>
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

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Story.css'

gsap.registerPlugin(ScrollTrigger)

const BIG = 'We don’t decorate. We build brands that people remember, trust and choose.'

export default function Story() {
  const ref = useRef<HTMLElement>(null)

  // Words light up one by one as the section scrolls through
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.story__big .w',
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '.story__big', start: 'top 80%', end: 'bottom 45%', scrub: true },
        })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section className="story" ref={ref} id="about">
      <div className="story__inner">
        <span className="wm-eyebrow">Our story</span>

        <p className="story__big">
          {BIG.split(' ').map((w, i) => (
            <span key={i} className={`w${/remember|trust|choose/.test(w) ? ' w--lime' : ''}`}>{w} </span>
          ))}
        </p>

        <div className="story__cols">
          <p className="story__shout">
            Since 2020.<br />
            No fluff.<br />
            No fleeting trends.
          </p>
          <p className="story__body">
            Watermelon started with a singular focus: turning ambitious brands into market leaders.
            We trade decoration for disciplined design architecture, bridging high-end visual craft with
            real business goals, so the companies we work with build identities that command attention
            and keep earning value long after launch.
          </p>
        </div>
      </div>
    </section>
  )
}

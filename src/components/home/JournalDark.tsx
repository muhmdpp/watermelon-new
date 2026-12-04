import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useDataContext } from '../../context/DataContext'
import './JournalDark.css'

export default function JournalDark() {
  const { blogPosts } = useDataContext()
  const trackRef = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  // Track scroll position to enable/disable the arrow buttons
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const update = () => {
      setAtStart(track.scrollLeft < 8)
      setAtEnd(track.scrollLeft + track.clientWidth > track.scrollWidth - 8)
    }
    update()
    track.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      track.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // Click-and-drag to scroll on desktop
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let down = false
    let startX = 0
    let startLeft = 0
    let moved = false

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      down = true
      moved = false
      startX = e.clientX
      startLeft = track.scrollLeft
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 5) {
        moved = true
        track.classList.add('is-dragging')
      }
      track.scrollLeft = startLeft - dx
    }
    const onUp = () => {
      down = false
      track.classList.remove('is-dragging')
    }
    // Don't follow a card link at the end of a drag
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        moved = false
      }
    }

    track.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    track.addEventListener('click', onClick, true)
    return () => {
      track.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      track.removeEventListener('click', onClick, true)
    }
  }, [])

  const scrollByCard = (dir: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector<HTMLElement>('.jd-card')
    const step = card ? card.offsetWidth + 24 : track.clientWidth * 0.8
    track.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  return (
    <section className="jd" id="journal">
      <div className="jd__head">
        <div>
          <span className="wm-eyebrow jd__eyebrow">Journal</span>
          <h2 className="jd__title">Latest news &amp; insights</h2>
        </div>
        <div className="jd__arrows">
          <button type="button" aria-label="Previous posts" onClick={() => scrollByCard(-1)} disabled={atStart}>
            <ArrowLeft size={20} />
          </button>
          <button type="button" aria-label="Next posts" onClick={() => scrollByCard(1)} disabled={atEnd}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>

      <div className="jd__track" ref={trackRef} data-lenis-prevent-horizontal>
        {blogPosts.map((post) => (
          <Link key={post.id} to={`/journal/${post.slug}`} className="jd-card" draggable={false}>
            <div className="jd-card__img">
              <img src={post.image} alt="" loading="lazy" draggable={false} />
              <span className="jd-card__tag">{post.category}</span>
              <img src="/logo-mark.png" alt="" className="jd-card__mark" draggable={false} />
            </div>
            <h3 className="jd-card__title">{post.title}</h3>
            <span className="jd-card__meta">
              {post.day} {post.monthYear} <i /> {post.readTime}
            </span>
          </Link>
        ))}
      </div>

      <div className="jd__foot">
        <Link to="/journal" className="wm-btn wm-btn--ghost-light">View all posts →</Link>
      </div>
    </section>
  )
}

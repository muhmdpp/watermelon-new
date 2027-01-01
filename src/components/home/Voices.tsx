import { useDataContext } from '../../context/DataContext'
import './Voices.css'

// Coloured, fanned-out testimonial cards (dark section)
const COLORS = ['#8AFF24', '#FFFFFF', '#C9FF96']

export default function Voices() {
  const { testimonials } = useDataContext()

  return (
    <section className="voices" aria-labelledby="voices-title">
      <header className="voices__head">
        <h2 id="voices-title" className="voices__title">We did the work. Clients did the talking.</h2>
        <p className="voices__sub">Turns out, doing great work for great people gets you great reviews too.</p>
      </header>

      <div className="voices__fan">
        {testimonials.map((t, i) => (
          <figure
            key={t.id}
            className="voice-card"
            style={{ '--bg': COLORS[i % COLORS.length], '--r': `${(i - 1) * 4}deg` } as React.CSSProperties}
          >
            <blockquote className="voice-card__quote">“{t.quote}”</blockquote>
            <figcaption className="voice-card__who">
              <img src={t.image} alt="" loading="lazy" />
              <span>
                <strong>{t.name}</strong>
                <small>{t.role}</small>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

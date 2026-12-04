import './BrandWall.css'

// Every image in public/brand_logos/ shows up here automatically
const logoModules = import.meta.glob<string>(
  '../../../public/brand_logos/*.{png,jpg,jpeg,svg,webp}',
  { query: '?url', import: 'default', eager: true }
)

// Logos that are white/very light and vanish on a white tile
const LIGHT_LOGOS = ['emara', 'govt', 'asli-malabari', 'fm', 'rb-logo']

const LOGOS = Object.entries(logoModules).map(([path, src]) => {
  const file = path.split('/').pop() || ''
  const base = file.replace(/\.[^/.]+$/, '')
  return {
    base,
    src: src || `/brand_logos/${file}`,
    name: base.split(/[-_]+/).map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
  }
})

export default function BrandWall() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <header className="brands__head">
        <span className="wm-eyebrow">The brands in the room</span>
        <h2 id="brands-title" className="brands__title">
          Trusted by founders,<br />governments and growing teams.
        </h2>
      </header>

      <ul className="brands__grid">
        {LOGOS.map((l, i) => (
          <li
            key={l.base}
            className={`brands__tile${LIGHT_LOGOS.includes(l.base) ? ' brands__tile--dark' : ''}`}
            style={{ '--d': `${(i % 6) * 60}ms` } as React.CSSProperties}
          >
            <img src={l.src} alt={l.name} loading="lazy" />
          </li>
        ))}
      </ul>
    </section>
  )
}

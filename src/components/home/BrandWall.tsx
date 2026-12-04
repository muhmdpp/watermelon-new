import './BrandWall.css'

// Every image in public/brand_logos/ shows up here automatically
const logoModules = import.meta.glob<string>(
  '../../../public/brand_logos/*.{png,jpg,jpeg,svg,webp}',
  { query: '?url', import: 'default', eager: true }
)

const LOGOS = Object.entries(logoModules).map(([path, src]) => {
  const file = path.split('/').pop() || ''
  const base = file.replace(/\.[^/.]+$/, '')
  return {
    base,
    src: src || `/brand_logos/${file}`,
    name: base.split(/[-_]+/).map((w) => w[0].toUpperCase() + w.slice(1)).join(' '),
  }
})

// Split the logos across rows that drift in alternating directions
const ROW_COUNT = 3
const ROWS = Array.from({ length: ROW_COUNT }, (_, r) => LOGOS.filter((_, i) => i % ROW_COUNT === r))

export default function BrandWall() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <h2 id="brands-title" className="brands__title">The brands in the room</h2>

      <div className="brands__rows">
        {ROWS.map((row, r) => (
          <div key={r} className={`brands__row${r % 2 ? ' brands__row--reverse' : ''}`}>
            {/* Two copies so the loop is seamless; the second is hidden from screen readers */}
            {[0, 1].map((copy) => (
              <ul key={copy} className="brands__track" aria-hidden={copy === 1}>
                {/* each row repeats twice so it is wider than any screen */}
                {[...row, ...row].map((l, i) => (
                  <li key={`${l.base}-${i}`} className="brands__item">
                    <img src={l.src} alt={copy === 0 && i < row.length ? l.name : ''} loading="lazy" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

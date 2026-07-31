import './Marquee.css'

const row1Logos = [
  { name: 'Asli Malabari',  file: 'asli-malabari.png' },
  { name: 'Emara',          file: 'emara.png' },
  { name: 'Govt',           file: 'govt.png' },
  { name: 'Granite',        file: 'granite.png' },
  { name: 'Infonete',       file: 'infonete.png' },
]

const row2Logos = [
  { name: 'Orama',          file: 'orama.png' },
  { name: 'RB Logo',        file: 'rb-logo.png' },
  { name: 'Teacheristic',   file: 'teacheristic.png' },
  { name: 'Wonderbee',      file: 'wonderbee.png' },
]

const totalCount = row1Logos.length + row2Logos.length

// Each row duplicated for seamless infinite loop
const row1 = [...row1Logos, ...row1Logos]
const row2 = [...row2Logos, ...row2Logos]

export default function Marquee() {
  return (
    <section className="marquee-section" id="clients" aria-label="Our clients">

      <div className="marquee-section__header">
        <span className="marquee-section__label">Trusted By</span>
        <div className="marquee-section__line" aria-hidden="true" />
       
      </div>

      {/* Wrapper that clips overflow and holds the gradient fade overlays */}
      <div className="marquee-section__wrapper">

        {/* Gradient edges */}
        <div className="marquee-section__fade marquee-section__fade--left"  aria-hidden="true" />
        <div className="marquee-section__fade marquee-section__fade--right" aria-hidden="true" />

        {/* Row 1 — scrolls left */}
        <div className="marquee-section__row">
          <div className="marquee-section__track marquee-section__track--left">
            {row1.map((logo, i) => (
              <div className="marquee-section__item" key={`r1-${logo.file}-${i}`}>
                <img
                  src={`/brand_logos/${logo.file}`}
                  alt={logo.name}
                  className="marquee-section__logo"
                  draggable="false"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 — scrolls right */}
        <div className="marquee-section__row">
          <div className="marquee-section__track marquee-section__track--right">
            {row2.map((logo, i) => (
              <div className="marquee-section__item" key={`r2-${logo.file}-${i}`}>
                <img
                  src={`/brand_logos/${logo.file}`}
                  alt={logo.name}
                  className="marquee-section__logo"
                  draggable="false"
                />
              </div>
            ))}
          </div>
        </div>

      </div>

    </section>
  )
}

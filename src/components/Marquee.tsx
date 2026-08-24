import './Marquee.css'

// Automatically load any image added to public/brand_logos/
const logoModules = import.meta.glob<string>(
  '../../public/brand_logos/*.{png,jpg,jpeg,svg,webp,PNG,JPG,JPEG,SVG,WEBP}',
  { query: '?url', import: 'default', eager: true }
)

const formatBrandName = (fileName: string) => {
  const base = fileName.replace(/\.[^/.]+$/, '')
  return base
    .split(/[-_]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const allLogos = Object.entries(logoModules).map(([filePath, resolvedSrc]) => {
  const file = filePath.split('/').pop() || ''
  return {
    name: formatBrandName(file),
    file,
    src: resolvedSrc || `/brand_logos/${file}`,
  }
})

type LogoEntry = {
  type: 'logo'
  name: string
  file: string
  src: string
}

type CtaEntry = {
  type: 'cta'
  title: string
  subtitle: string
  href: string
}

type MarqueeItem = LogoEntry | CtaEntry

const featureCta: CtaEntry = {
  type: 'cta',
  title: 'Want to feature here?',
  subtitle: 'Click here →',
  href: '#contact',
}

const logoEntries: LogoEntry[] = allLogos.map(l => ({ ...l, type: 'logo' }))

// Distribute logos: Row 1 has logos only, Row 2 (bottom row) includes the CTA card
const row1Items: MarqueeItem[] = logoEntries.filter((_, idx) => idx % 2 === 0)
const row2Items: MarqueeItem[] = [...logoEntries.filter((_, idx) => idx % 2 !== 0), featureCta]

// Duplicated 3x for seamless infinite marquee loop
const row1 = [...row1Items, ...row1Items, ...row1Items]
const row2 = [...row2Items, ...row2Items, ...row2Items]

const XL_LOGOS = ['granite.png', 'matco.png', 'aislar.png', 'akonia.png']
const LARGE_LOGOS = ['govt.png', 'infonete.png', 'wonderbee.png', 'hikq.png', 'nicecream.png', 'suyog.png', 'remal.png']

const getLogoClass = (file: string) => {
  const lower = file.toLowerCase()
  if (XL_LOGOS.some(item => lower.includes(item.replace('.png', '')))) return 'marquee-section__logo marquee-section__logo--xl'
  if (LARGE_LOGOS.some(item => lower.includes(item.replace('.png', '')))) return 'marquee-section__logo marquee-section__logo--lg'
  return 'marquee-section__logo'
}

export default function Marquee() {
  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const contactEl = document.getElementById('contact')
    if (contactEl) {
      e.preventDefault()
      contactEl.scrollIntoView({ behavior: 'smooth' })
      window.history.pushState(null, '', '#contact')
    }
  }

  const renderMarqueeItem = (item: MarqueeItem, key: string) => {
    if (item.type === 'cta') {
      return (
        <a
          href={item.href}
          onClick={handleCtaClick}
          className="marquee-section__item marquee-section__item--cta"
          key={key}
          aria-label="Want to feature your brand here? Contact Watermelon Branding"
        >
          <div className="marquee-cta">
            <span className="marquee-cta__badge">+ YOUR BRAND</span>
            <span className="marquee-cta__title">{item.title}</span>
            <span className="marquee-cta__action">{item.subtitle}</span>
          </div>
        </a>
      )
    }

    return (
      <div className="marquee-section__item" key={key}>
        <img
          src={item.src}
          alt={item.name}
          className={getLogoClass(item.file)}
          draggable="false"
        />
      </div>
    )
  }

  return (
    <section className="marquee-section" id="clients" aria-label="Our clients">

      {/* Section label above logo grid */}
      <div className="marquee-section__header container">
        <span className="marquee-section__label">// TRUSTED BY FORWARD-THINKING BRANDS</span>
      </div>

      {/* Wrapper that clips overflow and holds the gradient fade overlays */}
      <div className="marquee-section__wrapper">

        {/* Gradient edges */}
        <div className="marquee-section__fade marquee-section__fade--left"  aria-hidden="true" />
        <div className="marquee-section__fade marquee-section__fade--right" aria-hidden="true" />

        {/* Row 1 — scrolls left */}
        <div className="marquee-section__row">
          <div className="marquee-section__track marquee-section__track--left">
            {row1.map((item, i) => renderMarqueeItem(item, `r1-${item.type === 'logo' ? item.file : 'cta'}-${i}`))}
          </div>
        </div>

        {/* Divider line between row 1 and row 2 */}
        <div className="marquee-section__divider" aria-hidden="true" />

        {/* Row 2 — scrolls right */}
        <div className="marquee-section__row">
          <div className="marquee-section__track marquee-section__track--right">
            {row2.map((item, i) => renderMarqueeItem(item, `r2-${item.type === 'logo' ? item.file : 'cta'}-${i}`))}
          </div>
        </div>

      </div>

    </section>
  )
}




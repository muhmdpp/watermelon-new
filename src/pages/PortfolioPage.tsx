import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './PortfolioPage.css'

export interface GalleryItem {
  id: string
  slotNumber: string
  slug: string
  title: string
  description: string
  category: 'branding' | 'brochure' | 'app'
  image?: string
}

const FILTER_OPTIONS = [
  { label: 'All Projects', value: 'all' },
  { label: 'Logo & Branding', value: 'branding' },
  { label: 'Brochure & Print Design', value: 'brochure' },
  { label: 'Desktop & Mobile Apps', value: 'app' },
] as const

type FilterType = (typeof FILTER_OPTIONS)[number]['value']

const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'item-1',
    slotNumber: '01',
    slug: 'orama-travel-brochure',
    title: 'Orama Travel Brochure',
    description: 'Bespoke holiday brochure layout, destination guides, and tour packaging collateral.',
    category: 'brochure',
    image: '/portfolio/orama-travel-brochure.jpg',
  },
  {
    id: 'item-2',
    slotNumber: '02',
    slug: 'kerala-audit-report',
    title: 'Kerala Audit Annual Report',
    description: 'State government annual audit report publication design, typography system, and editorial spreads.',
    category: 'brochure',
    image: '/portfolio/kerala-audit-report.jpg',
  },
  {
    id: 'item-3',
    slotNumber: '03',
    slug: 'wonderbee',
    title: 'Wonderbee',
    description: 'Monogram fusion logo combining Malayalam character "മ" with a bee icon.',
    category: 'branding',
    image: '/portfolio/wonderbee.jpg',
  },
  {
    id: 'item-4',
    slotNumber: '04',
    slug: 'teacheristic',
    title: 'Teacheristic',
    description: 'Transformative wordmark shifting from expressive wiggly letterforms to clean sans-serif typography.',
    category: 'branding',
    image: '/portfolio/teachersitc.jpg',
  },
  {
    id: 'item-5',
    slotNumber: '05',
    slug: 'cusat',
    title: "Anchorage '26 (Ship Tech)",
    description: 'Fest brochure suite & print collateral launched by Shri V.D. Satheesan.',
    category: 'brochure',
    image: '/portfolio/cusat.jpeg',
  },
  {
    id: 'item-6',
    slotNumber: '06',
    slug: 'orama-logo',
    title: 'Orama Logo Design',
    description: 'Iconic DMC brand mark featuring a signature blue theme and flight window silhouette.',
    category: 'branding',
    image: '/portfolio/orama-logo.jpg',
  },
  {
    id: 'item-7',
    slotNumber: '07',
    slug: 'akonia',
    title: 'Akonia',
    description: 'AI-native tech training platform branding with growth symbol and electric wintergreen palette.',
    category: 'branding',
    image: '/portfolio/akonia.jpg',
  },
  {
    id: 'item-8',
    slotNumber: '08',
    slug: 'asli-malabari',
    title: 'Asli Malabari',
    description: 'Authentic Kerala Malabar restaurant identity & menu design for Malaysian dining spaces.',
    category: 'branding',
    image: '/portfolio/asli-malabari.jpg',
  },
  {
    id: 'item-9',
    slotNumber: '09',
    slug: 'remal-um-ghafa',
    title: 'Remal Um Ghafa',
    description: '20+ year legacy electrical trading establishment brand refresh in Al Ain, UAE.',
    category: 'branding',
    image: '/portfolio/remal-um-ghafa.jpg',
  },
  {
    id: 'item-10',
    slotNumber: '10',
    slug: 'ruhie',
    title: 'Ruhie',
    description: 'Bespoke personal logo mark & social media identity suite designed for an online writer.',
    category: 'branding',
    image: '/portfolio/ruhie.jpg',
  },
  {
    id: 'item-11',
    slotNumber: '11',
    slug: 'rajab',
    title: 'Rajab',
    description: 'Multi-decade Middle East computer trading enterprise brand refresh.',
    category: 'branding',
    image: '/portfolio/Rajab.jpg',
  },
  {
    id: 'item-12',
    slotNumber: '12',
    slug: 'guardex',
    title: 'Guardex',
    description: 'Security & protective systems brand identity in Qatar with monogram G shield icon.',
    category: 'branding',
    image: '/portfolio/guardex.jpg',
  },
  {
    id: 'item-13',
    slotNumber: '13',
    slug: 'fm-group',
    title: 'FM Group Logo',
    description: 'Elegant joined FM monogram scaled across Learning, Branding, Wedding, and Events.',
    category: 'branding',
    image: '/portfolio/fm.jpg',
  },
  {
    id: 'item-14',
    slotNumber: '14',
    slug: 'krispi',
    title: 'Krispi',
    description: 'Fried chicken brand identity with sharp-cut wordmark and integrated chicken motif.',
    category: 'branding',
    image: '/portfolio/krispi.jpg',
  },
  {
    id: 'item-15',
    slotNumber: '15',
    slug: 'emara',
    title: 'Emara',
    description: 'Premium & approachable international logistics identity for China-UAE import/export.',
    category: 'branding',
    image: '/portfolio/emara.jpg',
  },
  {
    id: 'item-16',
    slotNumber: '16',
    slug: 'parda-palace',
    title: 'Parda Palace',
    description: 'Desktop ERP application for Abaya measurement & client data management in Dubai.',
    category: 'app',
    image: '/portfolio/parda-palace.jpg',
  },
]

export default function PortfolioPage() {
  const [items] = useState<GalleryItem[]>(INITIAL_GALLERY_ITEMS)
  const [activeFilter, setActiveFilter] = useState<FilterType>('all')

  const filteredItems = items.filter(
    (item) => activeFilter === 'all' || item.category === activeFilter
  )

  return (
    <div className="portfolio-page">
      <Navbar />

      <main className="portfolio-page__main">
        <div className="portfolio-page__container">
          
          {/* Header Section matching reference layout */}
          <header className="portfolio-page__header">
            <div className="portfolio-page__header-left">
              <h1 className="portfolio-page__title">Portfolio</h1>
            </div>

            <div className="portfolio-page__header-right">
              <p className="portfolio-page__description">
                A curated archive of strategic brand identities, editorial brochures, and digital systems built to command attention.
              </p>
            </div>
          </header>

          {/* Filter Chips Bar */}
          <div className="portfolio-page__filters" aria-label="Filter Projects">
            {FILTER_OPTIONS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={`portfolio-page__filter-chip ${activeFilter === filter.value ? 'is-active' : ''}`}
                onClick={() => setActiveFilter(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Minimalist Photo Gallery Grid / Filtered Category View */}
          {activeFilter === 'all' ? (
            <section className="portfolio-page__gallery" aria-label="Photo Gallery Grid">
              
              {/* Row 1: Large landscape (left) + Portrait card (right) */}
              <div className="portfolio-page__row portfolio-page__row--top">
                <div className="portfolio-page__card portfolio-page__card--row1-left">
                  {renderCard(items[0])}
                </div>
                <div className="portfolio-page__card portfolio-page__card--row1-right">
                  {renderCard(items[1])}
                </div>
              </div>

              {/* Row 2: 3-column layout */}
              <div className="portfolio-page__row portfolio-page__row--mid">
                <div className="portfolio-page__card portfolio-page__card--row2-col1">
                  {renderCard(items[2])}
                </div>
                <div className="portfolio-page__card portfolio-page__card--row2-col2">
                  {renderCard(items[3])}
                </div>
                <div className="portfolio-page__card portfolio-page__card--row2-col3">
                  {renderCard(items[4])}
                </div>
              </div>

              {/* Row 3: Horizontal card (left) + Wide landscape (right) */}
              <div className="portfolio-page__row portfolio-page__row--bot">
                <div className="portfolio-page__card portfolio-page__card--row3-left">
                  {renderCard(items[5])}
                </div>
                <div className="portfolio-page__card portfolio-page__card--row3-right">
                  {renderCard(items[6])}
                </div>
              </div>

              {/* Row 4: Extra projects (items 7, 8) */}
              {items[7] && (
                <div className="portfolio-page__row portfolio-page__row--top">
                  <div className="portfolio-page__card portfolio-page__card--row1-left">
                    {renderCard(items[7])}
                  </div>
                  {items[8] && (
                    <div className="portfolio-page__card portfolio-page__card--row1-right">
                      {renderCard(items[8])}
                    </div>
                  )}
                </div>
              )}

              {/* Row 5: Extra projects (items 9, 10) */}
              {items[9] && (
                <div className="portfolio-page__row portfolio-page__row--bot">
                  <div className="portfolio-page__card portfolio-page__card--row3-left">
                    {renderCard(items[9])}
                  </div>
                  {items[10] && (
                    <div className="portfolio-page__card portfolio-page__card--row3-right">
                      {renderCard(items[10])}
                    </div>
                  )}
                </div>
              )}

              {/* Row 6: Extra projects (items 11, 12) */}
              {items[11] && (
                <div className="portfolio-page__row portfolio-page__row--top">
                  <div className="portfolio-page__card portfolio-page__card--row1-left">
                    {renderCard(items[11])}
                  </div>
                  {items[12] && (
                    <div className="portfolio-page__card portfolio-page__card--row1-right">
                      {renderCard(items[12])}
                    </div>
                  )}
                </div>
              )}

              {/* Row 7: Extra projects (items 13, 14) */}
              {items[13] && (
                <div className="portfolio-page__row portfolio-page__row--bot">
                  <div className="portfolio-page__card portfolio-page__card--row3-left">
                    {renderCard(items[13])}
                  </div>
                  {items[14] && (
                    <div className="portfolio-page__card portfolio-page__card--row3-right">
                      {renderCard(items[14])}
                    </div>
                  )}
                </div>
              )}

              {/* Row 8: Extra projects (items 15, 16) */}
              {items[15] && (
                <div className="portfolio-page__row portfolio-page__row--top">
                  <div className="portfolio-page__card portfolio-page__card--row1-left">
                    {renderCard(items[15])}
                  </div>
                </div>
              )}

            </section>
          ) : (
            <section className="portfolio-page__filtered-grid" aria-label="Filtered Projects Grid">
              {filteredItems.map((item) => (
                <div key={item.id} className="portfolio-page__card">
                  {renderCard(item)}
                </div>
              ))}
            </section>
          )}

        </div>
      </main>

      <Footer />
    </div>
  )
}

function renderCard(item?: GalleryItem) {
  if (!item) return null

  return (
    <Link to={`/portfolio/${item.slug}`} className="portfolio-page__card-anchor" aria-label={`View story ${item.title}`}>
      {item.image ? (
        <div className="portfolio-page__card-inner">
          <img
            src={item.image}
            alt={item.title || `Gallery frame ${item.slotNumber}`}
            className="portfolio-page__card-image"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="portfolio-page__card-empty">
          <div className="portfolio-page__empty-corner">
            <span className="portfolio-page__empty-index">{item.slotNumber}</span>
          </div>
          <div className="portfolio-page__empty-placeholder">
            <div className="portfolio-page__empty-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </div>
            <span className="portfolio-page__empty-text">Empty Story Slot</span>
          </div>
        </div>
      )}

      {/* Clean Bottom Gradient Overlay on Hover */}
      <div className="portfolio-page__card-overlay">
        <div className="portfolio-page__card-overlay-content">
          <div className="portfolio-page__card-overlay-top">
            <span className="portfolio-page__card-overlay-index">{item.slotNumber}</span>
            <span className="portfolio-page__card-link-btn">
              View Story <ArrowUpRight size={14} />
            </span>
          </div>
          <h3 className="portfolio-page__card-title">{item.title}</h3>
          <p className="portfolio-page__card-desc">{item.description}</p>
        </div>
      </div>
    </Link>
  )
}

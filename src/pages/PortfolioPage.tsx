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
  image?: string
}

const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'item-1',
    slotNumber: '01',
    slug: 'orama-travel-brochure',
    title: 'Orama Travel Brochure',
    description: 'A captivating destination catalog and multi-day tour itinerary editorial brochure.',
    image: '/portfolio/orama-travel-brochure.jpg',
  },
  {
    id: 'item-2',
    slotNumber: '02',
    slug: 'kerala-audit-report',
    title: 'Kerala Audit Annual Report',
    description: 'Official annual report publication crafted with structured data visualizations.',
    image: '/portfolio/kerala-audit-report.jpg',
  },
  {
    id: 'item-3',
    slotNumber: '03',
    slug: 'wonderbee',
    title: 'Wonderbee',
    description: 'Online Malayalam learning platform brand identity and logo mark.',
    image: '/portfolio/wonderbee.jpg',
  },
  {
    id: 'item-4',
    slotNumber: '04',
    slug: 'story-04',
    title: 'Story 04',
    description: 'Custom story description and project overview to be added.',
    image: '',
  },
  {
    id: 'item-5',
    slotNumber: '05',
    slug: 'story-05',
    title: 'Story 05',
    description: 'Custom story description and project overview to be added.',
    image: '',
  },
  {
    id: 'item-6',
    slotNumber: '06',
    slug: 'story-06',
    title: 'Story 06',
    description: 'Custom story description and project overview to be added.',
    image: '',
  },
  {
    id: 'item-7',
    slotNumber: '07',
    slug: 'story-07',
    title: 'Story 07',
    description: 'Custom story description and project overview to be added.',
    image: '',
  },
]

export default function PortfolioPage() {
  const [items] = useState<GalleryItem[]>(INITIAL_GALLERY_ITEMS)

  return (
    <div className="portfolio-page">
      <Navbar />

      <main className="portfolio-page__main">
        <div className="portfolio-page__container">
          
          {/* Header Section matching reference layout */}
          <header className="portfolio-page__header">
            <div className="portfolio-page__header-left">
              <span className="portfolio-page__tag">Selected Works</span>
              <h1 className="portfolio-page__title">Portfolio</h1>
            </div>

            <div className="portfolio-page__header-right">
              <p className="portfolio-page__description">
                A curated archive of strategic brand identities, editorial brochures, and digital systems built to command attention.
              </p>
            </div>
          </header>

          {/* Minimalist Photo Gallery Grid */}
          <section className="portfolio-page__gallery" aria-label="Photo Gallery Grid">
            
            {/* Row 1: Large landscape (left) + Portrait card (right) - Same Row Height */}
            <div className="portfolio-page__row portfolio-page__row--top">
              <div className="portfolio-page__card portfolio-page__card--row1-left">
                {renderCard(items[0])}
              </div>
              <div className="portfolio-page__card portfolio-page__card--row1-right">
                {renderCard(items[1])}
              </div>
            </div>

            {/* Row 2: 3-column layout (left, middle, right) - Same Row Height */}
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

            {/* Row 3: Horizontal card (left) + Wide landscape (right) - Same Row Height */}
            <div className="portfolio-page__row portfolio-page__row--bot">
              <div className="portfolio-page__card portfolio-page__card--row3-left">
                {renderCard(items[5])}
              </div>
              <div className="portfolio-page__card portfolio-page__card--row3-right">
                {renderCard(items[6])}
              </div>
            </div>

          </section>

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

      {/* Clean Bottom Gradient Overlay on Hover (No Full Blur) */}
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

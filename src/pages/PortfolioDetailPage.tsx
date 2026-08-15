import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './PortfolioDetailPage.css'

export default function PortfolioDetailPage() {
  const { slug } = useParams<{ slug: string }>()

  // Formatted title from slug for clean placeholder presentation
  const formattedTitle = slug
    ? slug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : 'Project Story'

  return (
    <div className="portfolio-detail-page">
      <Navbar />

      <main className="portfolio-detail__main">
        <div className="portfolio-detail__container">
          
          {/* Top navigation */}
          <div className="portfolio-detail__top">
            <Link to="/portfolio" className="portfolio-detail__back-link">
              <ArrowLeft size={16} /> Back to Portfolio
            </Link>
          </div>

          {/* Placeholder Header */}
          <header className="portfolio-detail__header">
            <span className="portfolio-detail__tag">Story Detail</span>
            <h1 className="portfolio-detail__title">{formattedTitle}</h1>
            <p className="portfolio-detail__subtitle">
              Content and story details will be added here.
            </p>
          </header>

          {/* Empty Canvas Area ready for custom content */}
          <div className="portfolio-detail__canvas">
            <div className="portfolio-detail__canvas-empty">
              <span className="portfolio-detail__empty-badge">Empty Canvas</span>
              <p className="portfolio-detail__empty-msg">
                Ready for custom layout, images, and stories.
              </p>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}

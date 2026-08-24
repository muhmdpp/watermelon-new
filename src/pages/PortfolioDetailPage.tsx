import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useDataContext } from '../context/DataContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './PortfolioDetailPage.css'

export default function PortfolioDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { projects } = useDataContext()
  
  const currentIndex = projects.findIndex((p) => p.slug === slug)
  const project = projects[currentIndex]

  if (!project) {
    return (
      <div className="portfolio-detail-page">
        <Navbar />
        <div className="portfolio-detail__not-found">
          <h2>Story Not Found</h2>
          <p>The requested story does not exist or has been relocated.</p>
          <Link to="/portfolio" className="portfolio-detail__back-btn">
            <ArrowLeft size={16} /> Back to Portfolio
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const nextProject = projects[(currentIndex + 1) % projects.length]
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length]

  const challengeParagraphs = project.challenge ? project.challenge.split('\n\n') : []
  const solutionParagraphs = project.solution ? project.solution.split('\n\n') : []

  return (
    <div className="portfolio-detail-page">
      <Navbar />

      <main className="portfolio-detail__main">
        <div className="portfolio-detail__container">
          
          {/* Top Back Navigation */}
          <div className="detail-top-nav">
            <Link to="/portfolio" className="detail-back-link">
              <ArrowLeft size={16} /> Back to Portfolio
            </Link>
          </div>

          {/* Project Title Header */}
          <header className="detail-header">
            <h1 className="detail-title">{project.title}</h1>
            <p className="detail-subtitle">{project.summary}</p>
          </header>

          {/* Centered Hero Image at Top */}
          <div className="detail-hero-image-wrap">
            <img
              src={project.img}
              alt={project.title}
              className="detail-hero-image"
            />
          </div>

          {/* 3-Column Text Grid Below Centered Image */}
          <div className="detail-columns-grid">
            
            {/* Column 1: Project Metadata & Overview */}
            <div className="detail-col detail-col--meta">
              <h3 className="detail-col-heading">Overview</h3>
              <div className="detail-meta-list">
                <div className="detail-meta-item">
                  <span className="detail-meta-label">Client</span>
                  <span className="detail-meta-value">{project.client}</span>
                </div>
                <div className="detail-meta-item">
                  <span className="detail-meta-label">Category</span>
                  <span className="detail-meta-value">{project.category}</span>
                </div>
                <div className="detail-meta-item">
                  <span className="detail-meta-label">Services</span>
                  <span className="detail-meta-value">{project.services.join(', ')}</span>
                </div>
              </div>
            </div>

            {/* Column 2: The Challenge */}
            <div className="detail-col">
              <h3 className="detail-col-heading">The Challenge</h3>
              {challengeParagraphs.map((para, i) => (
                <p key={i} className="detail-col-text">
                  {para}
                </p>
              ))}
            </div>

            {/* Column 3: The Solution & Results */}
            <div className="detail-col">
              <h3 className="detail-col-heading">The Solution</h3>
              {solutionParagraphs.map((para, i) => (
                <p key={i} className="detail-col-text">
                  {para}
                </p>
              ))}

              {(project.equation || project.equationImg) && (
                <div className="detail-equation-card">
                  <span className="detail-equation-label">CONCEPT FORMULA</span>
                  {project.equationImg ? (
                    <img src={project.equationImg} alt="Concept Formula" className="detail-equation-img" />
                  ) : (
                    <div className="detail-equation-formula">{project.equation}</div>
                  )}
                </div>
              )}

              {project.results && project.results.length > 0 && (
                <div className="detail-results-block">
                  <h4 className="detail-results-heading">Key Outcomes</h4>
                  <ul className="detail-results-list">
                    {project.results.map((res, i) => (
                      <li key={i} className="detail-results-item">
                        {res}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

          </div>

          {/* Gallery Assets if any */}
          {project.gallery && project.gallery.length > 1 && (
            <div className="detail-gallery">
              {project.gallery.slice(1).map((img, idx) => (
                <div key={idx} className="detail-gallery-item">
                  <img src={img} alt={`${project.title} Asset ${idx + 2}`} className="detail-gallery-img" />
                </div>
              ))}
            </div>
          )}

          {/* Bottom Next / Prev Navigation */}
          <nav className="detail-bottom-nav">
            <Link to={`/portfolio/${prevProject.slug}`} className="detail-nav-btn detail-nav-btn--prev">
              <span className="detail-nav-dir">← Previous Project</span>
              <span className="detail-nav-title">{prevProject.title}</span>
            </Link>
            <Link to={`/portfolio/${nextProject.slug}`} className="detail-nav-btn detail-nav-btn--next">
              <span className="detail-nav-dir">Next Project →</span>
              <span className="detail-nav-title">{nextProject.title}</span>
            </Link>
          </nav>

        </div>
      </main>

      <Footer />
    </div>
  )
}

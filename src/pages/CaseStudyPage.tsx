import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useDataContext } from '../context/DataContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './CaseStudyPage.css'

export default function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>()
  const { projects } = useDataContext()
  
  const currentIndex = projects.findIndex((p) => p.slug === slug)
  const project = projects[currentIndex]

  if (!project) {
    return (
      <div className="case-study-page">
        <Navbar />
        <div className="case-study-page__not-found">
          <h2>Project Not Found</h2>
          <p>The requested case study does not exist or has been relocated.</p>
          <Link to="/works" className="case-study-page__back-btn">
            <ArrowLeft size={18} /> Back to All Projects
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const nextProject = projects[(currentIndex + 1) % projects.length]
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length]

  return (
    <div className="case-study-page">
      <Navbar />

      {/* Hero Section */}
      <header className="case-study__hero">
        <div className="case-study__container">
          
          <div className="case-study__top-bar">
            <Link to="/works" className="case-study__back-link">
              <ArrowLeft size={16} /> Back to Works
            </Link>
            <span className="case-study__id-badge">// {project.id}</span>
          </div>

          <h1 className="case-study__title">{project.title}</h1>
          <p className="case-study__subtitle">{project.summary}</p>

          {/* Minimal Metadata Bar */}
          <div className="case-study__meta-grid">
            <div className="case-study__meta-item">
              <span className="case-study__meta-label">Client</span>
              <span className="case-study__meta-value">{project.client}</span>
            </div>
            <div className="case-study__meta-item">
              <span className="case-study__meta-label">Category</span>
              <span className="case-study__meta-value">{project.category}</span>
            </div>
            <div className="case-study__meta-item">
              <span className="case-study__meta-label">Year</span>
              <span className="case-study__meta-value">{project.year}</span>
            </div>
            <div className="case-study__meta-item">
              <span className="case-study__meta-label">Services</span>
              <span className="case-study__meta-value">{project.services.join(' • ')}</span>
            </div>
          </div>

        </div>
      </header>

      {/* Banner Image */}
      <section className="case-study__banner-section">
        <div className="case-study__container">
          <div className="case-study__banner-wrap">
            <img
              src={project.img}
              alt={`${project.title} Banner`}
              className="case-study__banner-img"
            />
          </div>
        </div>
      </section>

      {/* Minimal Horizontal Results Row */}
      <section className="case-study__results-section">
        <div className="case-study__container">
          <div className="case-study__results-row">
            {project.results.map((result, i) => (
              <div key={i} className="case-study__result-card">
                <span className="case-study__result-num">0{i + 1}</span>
                <span className="case-study__result-text">{result}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Narrative Story */}
      <section className="case-study__narrative">
        <div className="case-study__container case-study__narrative-content">
          
          <article className="case-study__block">
            <span className="case-study__block-label">// 01 THE CHALLENGE</span>
            <h2 className="case-study__block-title">Redefining market expectations.</h2>
            <p className="case-study__block-body">{project.challenge}</p>
          </article>

          <article className="case-study__block">
            <span className="case-study__block-label">// 02 THE SOLUTION &amp; SYSTEM</span>
            <h2 className="case-study__block-title">Disciplined design with measurable impact.</h2>
            <p className="case-study__block-body">{project.solution}</p>
          </article>

        </div>
      </section>

      {/* Visual Deliverables Gallery */}
      <section className="case-study__gallery">
        <div className="case-study__container">
          <div className="case-study__gallery-header">
            <span className="case-study__block-label">// 03 VISUAL DELIVERABLES</span>
            <h2 className="case-study__gallery-title">Brand Artifacts</h2>
          </div>

          <div className="case-study__gallery-grid">
            {project.gallery.map((galleryImg, index) => (
              <div key={index} className="case-study__gallery-card">
                <img
                  src={galleryImg}
                  alt={`${project.title} Asset ${index + 1}`}
                  className="case-study__gallery-img"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Next / Prev Project Bar */}
      <section className="case-study__nav-bar">
        <div className="case-study__container case-study__nav-flex">
          <Link to={`/works/${prevProject.slug}`} className="case-study__nav-item case-study__nav-item--prev">
            <span className="case-study__nav-dir">← Previous Project</span>
            <span className="case-study__nav-name">{prevProject.title}</span>
          </Link>

          <Link to={`/works/${nextProject.slug}`} className="case-study__nav-item case-study__nav-item--next">
            <span className="case-study__nav-dir">Next Project →</span>
            <span className="case-study__nav-name">{nextProject.title}</span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}

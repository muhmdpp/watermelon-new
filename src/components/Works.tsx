import { Link } from 'react-router-dom'
import { useDataContext } from '../context/DataContext'
import { ArrowRight } from 'lucide-react'
import './Works.css'

export default function Works() {
  const { projects } = useDataContext()

  // Select 10 logo & brand mark projects for 2-row grid wall
  const logoSlugs = [
    'wonderbee',
    'orama-logo',
    'asli-malabari',
    'remal-um-ghafa',
    'ruhie',
    'rajab',
    'guardex',
    'fm-group',
    'krispi',
    'emara',
  ]

  const logoProjects = logoSlugs.map((slug) => {
    return projects.find((p) => p.slug === slug) || projects[0]
  })

  return (
    <section className="logo-mosaic-section" id="work">
      <div className="logo-mosaic-container">
        
        {/* Header Bar */}
        <div className="logo-mosaic-header">
          <div className="logo-mosaic-header__left">
            <span className="logo-mosaic-badge">// BRAND MARKS & CLIENTS</span>
            <h2 className="logo-mosaic-title">Some Of The Brands We've Worked With</h2>
          </div>
        </div>

        {/* 2-Row Sharp Grid Wall — Hover Enlarges Image Only (No Overlay Text) */}
        <div className="logo-mosaic-grid-wrapper">
          <div className="logo-mosaic-grid">
            {logoProjects.map((project) => (
              <Link
                to={`/works/${project.slug}`}
                key={project.slug}
                className={`logo-mosaic-tile logo-mosaic-tile--${project.slug}`}
                title={project.title}
              >
                <div className="logo-mosaic-tile__inner">
                  <img
                    src={project.img}
                    alt={project.title}
                    className="logo-mosaic-tile__img"
                    loading="lazy"
                  />
                </div>
              </Link>
            ))}
          </div>

          {/* Bottom-to-Top Gradient Fade Overlay */}
          <div className="logo-mosaic-grid__bottom-gradient" aria-hidden="true" />

          {/* Centered Floating 'Explore Our Portfolio' Button directly ON TOP of the Grid */}
          <div className="logo-mosaic-grid__floating-cta">
            <Link to="/portfolio" className="logo-mosaic-cta-btn">
              <span>Explore Our Portfolio</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

      </div>
    </section>
  )
}

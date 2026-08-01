import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Filter } from 'lucide-react'
import { CATEGORIES, type Project } from '../data/projectsData'
import { useDataContext } from '../context/DataContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './WorksPage.css'

export default function WorksPage() {
  const { projects } = useDataContext()
  const [activeFilter, setActiveFilter] = useState<string>('all')

  const filteredProjects: Project[] = activeFilter === 'all'
    ? projects
    : projects.filter((p) => p.tag === activeFilter)

  return (
    <div className="works-page">
      <Navbar />

      <header className="works-page__hero">
        <div className="works-page__hero-container">
          <span className="works-page__label">// Selected Portfolio</span>
          <h1 className="works-page__title">
            All Projects &amp;<br />Case Studies.
          </h1>
          <p className="works-page__subtitle">
            Explore our complete archive of strategic brand identities, editorial brochures, geometric logo marks, and digital product design systems.
          </p>

          {/* Filter Bar */}
          <div className="works-page__filter-bar">
            <div className="works-page__filter-label">
              <Filter size={16} />
              <span>Filter By:</span>
            </div>

            <div className="works-page__filter-tabs">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  className={`works-page__filter-btn${
                    activeFilter === cat.value ? ' works-page__filter-btn--active' : ''
                  }`}
                  onClick={() => setActiveFilter(cat.value)}
                >
                  {cat.label}
                  <span className="works-page__filter-count">
                    {cat.value === 'all'
                      ? projects.length
                      : projects.filter((p) => p.tag === cat.value).length}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Grid of Projects */}
      <section className="works-page__grid-section">
        <div className="works-page__grid-container">
          {filteredProjects.length === 0 ? (
            <div className="works-page__empty">
              <h3>No projects found in this category.</h3>
            </div>
          ) : (
            <div className="works-page__grid">
              {filteredProjects.map((project) => (
                <Link
                  to={`/works/${project.slug}`}
                  key={project.slug}
                  className="works-page__card"
                >
                  <div className="works-page__card-img-wrap">
                    <img
                      src={project.img}
                      alt={project.title}
                      className="works-page__card-img"
                    />
                    <span className="works-page__card-tag">
                      {project.category}
                    </span>
                  </div>

                  <div className="works-page__card-content">
                    <div className="works-page__card-header">
                      <span className="works-page__card-id">{project.id}</span>
                      <span className="works-page__card-year">{project.year}</span>
                    </div>

                    <h2 className="works-page__card-title">{project.title}</h2>
                    <p className="works-page__card-summary">{project.summary}</p>

                    <div className="works-page__card-footer">
                      <span className="works-page__card-client">{project.client}</span>
                      <span className="works-page__card-link">
                        View Case Study <ArrowUpRight size={18} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}

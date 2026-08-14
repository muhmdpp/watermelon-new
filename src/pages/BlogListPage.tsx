import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Filter, Clock, User } from 'lucide-react'
import { useDataContext } from '../context/DataContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './BlogListPage.css'

export default function BlogListPage() {
  const { blogPosts } = useDataContext()
  const [activeCategory, setActiveCategory] = useState<string>('all')

  const categories = [
    { label: 'All Articles', value: 'all' },
    { label: 'Tech & UI/UX', value: 'Tech & UI/UX' },
    { label: 'Design Strategy', value: 'Design Strategy' },
    { label: 'Editorial & Print', value: 'Editorial & Print' },
    { label: 'Branding', value: 'Branding' },
  ]

  const filteredPosts = activeCategory === 'all'
    ? blogPosts
    : blogPosts.filter(p => p.category === activeCategory)

  return (
    <div className="blog-list-page">
      <Navbar />

      <header className="blog-list__hero">
        <div className="blog-list__container">
          <span className="blog-list__label">// Editorial &amp; Tech Journal</span>
          <h1 className="blog-list__title">
            Insights on Design,<br />Tech &amp; Brand Systems.
          </h1>
          <p className="blog-list__subtitle">
            Strategic analysis, AI design breakdowns, editorial print mechanics, and conversion-focused visual identity guidelines engineered for high-growth enterprises.
          </p>

          {/* Filter Tabs */}
          <div className="blog-list__filter-bar">
            <div className="blog-list__filter-label">
              <Filter size={16} />
              <span>Topics:</span>
            </div>
            <div className="blog-list__filter-tabs">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  className={`blog-list__filter-btn${activeCategory === cat.value ? ' blog-list__filter-btn--active' : ''}`}
                  onClick={() => setActiveCategory(cat.value)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

        </div>
      </header>

      {/* Blog Grid Section */}
      <section className="blog-list__grid-section">
        <div className="blog-list__container">
          <div className="blog-list__grid">
            {filteredPosts.map((post) => (
              <article key={post.slug} className="blog-card">
                <Link to={`/journal/${post.slug}`} className="blog-card__img-wrap">
                  <img src={post.image} alt={post.title} className="blog-card__img" />
                  <span className="blog-card__category">{post.category}</span>
                </Link>

                <div className="blog-card__content">
                  <div className="blog-card__meta">
                    <span className="blog-card__meta-item">
                      <Clock size={14} /> {post.readTime}
                    </span>
                    <span className="blog-card__meta-item">
                      <User size={14} /> {post.author}
                    </span>
                  </div>

                  <h2 className="blog-card__title">
                    <Link to={`/journal/${post.slug}`}>{post.title}</Link>
                  </h2>

                  <p className="blog-card__summary">{post.summary}</p>

                  <div className="blog-card__footer">
                    <span className="blog-card__date-str">
                      {post.monthYear}
                    </span>
                    <Link to={`/journal/${post.slug}`} className="blog-card__link">
                      Read Article <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

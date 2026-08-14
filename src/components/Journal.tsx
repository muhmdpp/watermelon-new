import { Link } from 'react-router-dom'
import { useDataContext } from '../context/DataContext'
import './Journal.css'

export default function Journal() {
  const { blogPosts } = useDataContext()

  return (
    <section className="journal" id="journal">
      <div className="journal__container">
        
        {/* Section Header */}
        <div className="journal__header">
          <div className="journal__header-left">
            <span className="journal__label">// Journal</span>
            <h2 className="journal__heading">Tech &amp; Design Insights</h2>
          </div>
          <Link to="/journal" className="journal__view-all">
            View All Posts →
          </Link>
        </div>

        {/* 4-Column Cards Grid */}
        <div className="journal__grid">
          {blogPosts.map((post) => (
            <article className="journal-card" key={post.id}>
              
              {/* Top White Section: Title & Massive Date */}
              <div className="journal-card__top">
                <h3 className="journal-card__title">
                  <Link to={`/journal/${post.slug}`}>{post.title}</Link>
                </h3>

                <div className="journal-card__date">
                  <span className="journal-card__day">{post.day}</span>
                  <div className="journal-card__date-meta">
                    <span className="journal-card__month-year">{post.monthYear}</span>
                    <span className="journal-card__weekday">{post.weekday}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Section: Image + Category Badge */}
              <Link to={`/journal/${post.slug}`} className="journal-card__image-container">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  className="journal-card__image" 
                />
                <span className="journal-card__badge">{post.category}</span>
              </Link>

            </article>
          ))}
        </div>

      </div>
    </section>
  )
}

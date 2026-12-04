import { Link } from 'react-router-dom'
import { useDataContext } from '../../context/DataContext'
import './JournalDark.css'

export default function JournalDark() {
  const { blogPosts } = useDataContext()

  return (
    <section className="jd" id="journal">
      <div className="jd__head">
        <h2 className="jd__title">Latest from the journal</h2>
        <Link to="/journal" className="wm-btn wm-btn--ghost-light">View all posts →</Link>
      </div>

      <div className="jd__row">
        {blogPosts.slice(0, 3).map((post) => (
          <Link key={post.id} to={`/journal/${post.slug}`} className="jd-card">
            <div className="jd-card__img">
              <img src={post.image} alt="" loading="lazy" />
              <span className="jd-card__tag">{post.category}</span>
            </div>
            <h3 className="jd-card__title">{post.title}</h3>
            <span className="jd-card__date">{post.day} {post.monthYear}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

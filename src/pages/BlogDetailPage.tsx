import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, User, ChevronDown, MessageSquare } from 'lucide-react'
import type { BlogPost } from '../content/blogs'
import { useDataContext } from '../context/DataContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { WHATSAPP_NUMBER } from '../data/servicesData'
import './BlogDetailPage.css'

/** Three more articles: the same subject first, then the ones that follow in the list */
function nextPosts(post: BlogPost, all: BlogPost[]) {
  const at = all.findIndex((p) => p.slug === post.slug)
  const rest = [...all.slice(at + 1), ...all.slice(0, at)]
  return [...rest.filter((p) => p.category === post.category).slice(0, 1), ...rest]
    .filter((p, i, list) => list.indexOf(p) === i).slice(0, 3)
}

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { blogPosts } = useDataContext()
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const post = blogPosts.find((p) => p.slug === slug)

  if (!post) {
    return (
      <div className="blog-detail-page">
        <Navbar />
        <div className="blog-detail__not-found">
          <h2>Article Not Found</h2>
          <p>The requested journal publication does not exist or has been updated.</p>
          <Link to="/journal" className="blog-detail__back-btn">
            <ArrowLeft size={16} /> Back to All Articles
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index)
  }

  return (
    <div className="blog-detail-page">
      <Navbar />

      {/* Hero / Header Header */}
      <header className="blog-detail__hero">
        <div className="blog-detail__container">
          
          <div className="blog-detail__breadcrumbs">
            <Link to="/" className="blog-detail__crumb">Home</Link>
            <span className="blog-detail__crumb-sep">/</span>
            <Link to="/journal" className="blog-detail__crumb">Journal</Link>
            <span className="blog-detail__crumb-sep">/</span>
            <span className="blog-detail__crumb-active">{post.category}</span>
          </div>

          <span className="blog-detail__badge">{post.category}</span>
          
          <h1 className="blog-detail__title">{post.title}</h1>
          
          <p className="blog-detail__lead">{post.summary}</p>

          <div className="blog-detail__author-bar">
            <div className="blog-detail__author-info">
              <span className="blog-detail__meta-tag">
                <User size={15} /> {post.author}
              </span>
              <span className="blog-detail__meta-tag">
                <Clock size={15} /> {post.readTime}
              </span>
              <span className="blog-detail__meta-tag">
                {post.weekday}, {post.day} {post.monthYear}
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* Featured Cover Banner Image */}
      <section className="blog-detail__banner-section">
        <div className="blog-detail__container">
          <div className="blog-detail__img-wrap">
            <img src={post.image} alt={post.title} className="blog-detail__img" />
          </div>
          {post.imageNote && <p className="blog-detail__img-note">{post.imageNote}</p>}
        </div>
      </section>

      {/* Article Content & Body */}
      <article className="blog-detail__article">
        <div className="blog-detail__container blog-detail__reading-width">

          {post.contentBlocks.map((block, i) => {
            if (block.type === 'h2') {
              return <h2 key={i} className="blog-detail__h2">{block.text}</h2>
            }
            if (block.type === 'h3') {
              return <h3 key={i} className="blog-detail__h3">{block.text}</h3>
            }
            if (block.type === 'paragraph') {
              return <p key={i} className="blog-detail__p">{block.text}</p>
            }
            if (block.type === 'bulletList' && block.items) {
              return (
                <ul key={i} className="blog-detail__bullets">
                  {block.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )
            }
            if (block.type === 'quote') {
              return (
                <blockquote key={i} className="blog-detail__quote">
                  "{block.text}"
                </blockquote>
              )
            }
            if (block.type === 'sources' && block.links) {
              return (
                <div key={i} className="blog-detail__sources">
                  <h2>{block.text}</h2>
                  <ul>
                    {block.links.map((l) => (
                      <li key={l.url}><a href={l.url} target="_blank" rel="noopener">{l.name}</a></li>
                    ))}
                  </ul>
                </div>
              )
            }
            if (block.type === 'callout') {
              return (
                <div key={i} className="blog-detail__callout">
                  <p className="blog-detail__callout-text">{block.text}</p>
                  {block.linkUrl && block.linkText && (
                    <a
                      href={block.linkUrl}
                      target={block.linkUrl.startsWith('http') ? '_blank' : '_self'}
                      rel="noreferrer"
                      className="blog-detail__callout-link"
                    >
                      {block.linkText}
                    </a>
                  )}
                </div>
              )
            }
            return null
          })}

          {/* AI Overview / FAQ Section */}
          {post.faqs && post.faqs.length > 0 && (
            <div className="blog-detail__faq-block">
              <h2 className="blog-detail__faq-heading">Frequently Asked Questions</h2>

              <div className="blog-detail__accordion">
                {post.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className={`blog-detail__faq-item${openFaqIndex === idx ? ' blog-detail__faq-item--open' : ''}`}
                  >
                    <button
                      className="blog-detail__faq-question"
                      onClick={() => toggleFaq(idx)}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown size={18} className="blog-detail__faq-icon" />
                    </button>
                    <div className="blog-detail__faq-answer" hidden={openFaqIndex !== idx}>
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fallback Internal Services Navigation */}
          {post.relatedServices && post.relatedServices.length > 0 && (
            <div className="blog-detail__related">
              <span className="blog-detail__related-title">Explore Related Agency Capabilities:</span>
              <div className="blog-detail__related-pills">
                {post.relatedServices.map((rel, idx) => (
                  <a
                    key={idx}
                    href={rel.url}
                    target={rel.url.startsWith('http') ? '_blank' : '_self'}
                    rel="noreferrer"
                    className="blog-detail__related-pill"
                  >
                    {rel.name}
                  </a>
                ))}
              </div>
            </div>
          )}

          <nav className="blog-detail__next" aria-label="More articles">
            <h2>Read next</h2>
            {nextPosts(post, blogPosts).map((p) => <Link key={p.slug} to={`/journal/${p.slug}`}>{p.title}</Link>)}
          </nav>

          {/* WhatsApp Direct CTA Banner */}
          <div className="blog-detail__cta-card">
            <div className="blog-detail__cta-content">
              <h3>Transform Your Brand Architecture</h3>
              <p>Partner with Watermelon Branding Agency to construct a high-converting visual identity system.</p>
            </div>
            <div className="blog-detail__cta-action">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
                className="blog-detail__whatsapp-btn"
              >
                <MessageSquare size={18} /> Chat on WhatsApp
              </a>
            </div>
          </div>

        </div>
      </article>

      <Footer />
    </div>
  )
}

import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Lock,
  Plus,
  Edit2,
  Trash2,
  Search,
  ExternalLink,
  RotateCcw,
  LogOut,
  X,
  Briefcase,
  MessageSquare,
  BookOpen,
} from 'lucide-react'
import { useDataContext, type TestimonialItem } from '../context/DataContext'
import type { Project } from '../data/projectsData'
import type { BlogPost } from '../content/blogs'
import './AdminPage.css'

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('wm_admin_auth') === 'true'
  })
  const [passcode, setPasscode] = useState('')
  const [passError, setPassError] = useState('')

  const [activeTab, setActiveTab] = useState<'projects' | 'testimonials' | 'blogs'>('projects')
  const [searchQuery, setSearchQuery] = useState('')

  // Modals state
  const [projectModal, setProjectModal] = useState<{ open: boolean; data?: Project }>({ open: false })
  const [testimonialModal, setTestimonialModal] = useState<{ open: boolean; data?: TestimonialItem }>({ open: false })
  const [blogModal, setBlogModal] = useState<{ open: boolean; data?: BlogPost }>({ open: false })

  const {
    projects,
    testimonials,
    blogPosts,
    addProject,
    updateProject,
    deleteProject,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    addBlogPost,
    updateBlogPost,
    deleteBlogPost,
    resetToDefaults,
  } = useDataContext()

  // Handle Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    // Default passkey: watermelon2026
    if (passcode === 'watermelon2026' || passcode === 'admin') {
      localStorage.setItem('wm_admin_auth', 'true')
      setAuthenticated(true)
      setPassError('')
    } else {
      setPassError('Invalid passcode. Use "watermelon2026".')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('wm_admin_auth')
    setAuthenticated(false)
  }

  // --- PASSKEY LOGIN SCREEN ---
  if (!authenticated) {
    return (
      <div className="admin-page admin-auth">
        <div className="admin-auth__card">
          <div className="admin-auth__icon-wrap">
            <Lock size={28} />
          </div>
          <h1 className="admin-auth__title">Admin Portal</h1>
          <p className="admin-auth__subtitle">Watermelon Branding Agency</p>

          <form onSubmit={handleLogin} className="admin-auth__form">
            <div className="admin-auth__input-wrap">
              <input
                type="password"
                placeholder="Enter admin passcode"
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                className="admin-auth__input"
                autoFocus
              />
            </div>
            {passError && <p className="admin-auth__error">{passError}</p>}
            <button type="submit" className="admin-auth__btn">
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Filtered Lists
  const filteredProjects = projects.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.client.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredTestimonials = testimonials.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.quote.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredBlogs = blogPosts.filter(b =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="admin-page admin-dashboard">
      
      {/* Top Navbar */}
      <nav className="admin-nav">
        <div className="admin-nav__inner">
          <div className="admin-nav__brand">
            <img src="/logo-www26.png" alt="Watermelon" className="admin-nav__logo" />
            <span className="admin-nav__tag">CMS Portal</span>
          </div>

          <div className="admin-nav__right">
            <Link to="/" className="admin-nav__link-btn">
              Live Website <ExternalLink size={14} />
            </Link>
            <button onClick={handleLogout} className="admin-nav__logout-btn">
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Header & Tabs */}
      <header className="admin-header">
        <div className="admin-header__container">
          <div className="admin-header__top">
            <div>
              <h1 className="admin-header__title">Content Management</h1>
            </div>

            <button onClick={resetToDefaults} className="admin-header__reset-btn">
              <RotateCcw size={14} /> Reset Initial Data
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="admin-tabs">
            <button
              className={`admin-tab ${activeTab === 'projects' ? 'admin-tab--active' : ''}`}
              onClick={() => { setActiveTab('projects'); setSearchQuery('') }}
            >
              <Briefcase size={16} /> Works / Case Studies
              <span className="admin-tab__count">{projects.length}</span>
            </button>

            <button
              className={`admin-tab ${activeTab === 'testimonials' ? 'admin-tab--active' : ''}`}
              onClick={() => { setActiveTab('testimonials'); setSearchQuery('') }}
            >
              <MessageSquare size={16} /> Testimonials
              <span className="admin-tab__count">{testimonials.length}</span>
            </button>

            <button
              className={`admin-tab ${activeTab === 'blogs' ? 'admin-tab--active' : ''}`}
              onClick={() => { setActiveTab('blogs'); setSearchQuery('') }}
            >
              <BookOpen size={16} /> Journal / Blog
              <span className="admin-tab__count">{blogPosts.length}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="admin-main">
        <div className="admin-main__container">
          
          {/* Toolbar (Search & Add Button) */}
          <div className="admin-toolbar">
            <div className="admin-search">
              <Search size={16} className="admin-search__icon" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="admin-search__input"
              />
            </div>

            {activeTab === 'projects' && (
              <button onClick={() => setProjectModal({ open: true })} className="admin-add-btn">
                <Plus size={16} /> Add New Project
              </button>
            )}

            {activeTab === 'testimonials' && (
              <button onClick={() => setTestimonialModal({ open: true })} className="admin-add-btn">
                <Plus size={16} /> Add Testimonial
              </button>
            )}

            {activeTab === 'blogs' && (
              <button onClick={() => setBlogModal({ open: true })} className="admin-add-btn">
                <Plus size={16} /> Add Blog Post
              </button>
            )}
          </div>

          {/* TAB 1: PROJECTS */}
          {activeTab === 'projects' && (
            <div className="admin-card-grid">
              {filteredProjects.map(p => (
                <div key={p.slug} className="admin-item-card">
                  <div className="admin-item-card__img-wrap">
                    <img src={p.img} alt={p.title} className="admin-item-card__img" />
                    <span className="admin-item-card__badge">{p.category}</span>
                  </div>
                  <div className="admin-item-card__body">
                    <h3 className="admin-item-card__title">{p.title}</h3>
                    <p className="admin-item-card__subtitle">{p.client} • {p.year}</p>
                    <p className="admin-item-card__desc">{p.summary}</p>
                    <div className="admin-item-card__actions">
                      <button onClick={() => setProjectModal({ open: true, data: p })} className="admin-btn-edit">
                        <Edit2 size={14} /> Edit
                      </button>
                      <button onClick={() => deleteProject(p.slug)} className="admin-btn-delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="admin-card-grid">
              {filteredTestimonials.map(t => (
                <div key={t.id} className="admin-item-card">
                  <div className="admin-item-card__img-wrap" style={{ height: '180px' }}>
                    <img src={t.image} alt={t.name} className="admin-item-card__img" />
                  </div>
                  <div className="admin-item-card__body">
                    <h3 className="admin-item-card__title">{t.name}</h3>
                    <p className="admin-item-card__subtitle">{t.role}</p>
                    <p className="admin-item-card__desc">"{t.quote}"</p>
                    <div className="admin-item-card__actions">
                      <button onClick={() => setTestimonialModal({ open: true, data: t })} className="admin-btn-edit">
                        <Edit2 size={14} /> Edit
                      </button>
                      <button onClick={() => deleteTestimonial(t.id)} className="admin-btn-delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: BLOGS */}
          {activeTab === 'blogs' && (
            <div className="admin-card-grid">
              {filteredBlogs.map(b => (
                <div key={b.id} className="admin-item-card">
                  <div className="admin-item-card__img-wrap">
                    <img src={b.image} alt={b.title} className="admin-item-card__img" />
                    <span className="admin-item-card__badge">{b.category}</span>
                  </div>
                  <div className="admin-item-card__body">
                    <h3 className="admin-item-card__title">{b.title}</h3>
                    <p className="admin-item-card__subtitle">{b.day} {b.monthYear} ({b.weekday})</p>
                    <div className="admin-item-card__actions">
                      <button onClick={() => setBlogModal({ open: true, data: b })} className="admin-btn-edit">
                        <Edit2 size={14} /> Edit
                      </button>
                      <button onClick={() => deleteBlogPost(b.id)} className="admin-btn-delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </main>

      {/* --- MODAL FOR PROJECTS --- */}
      {projectModal.open && (
        <ProjectModalForm
          initial={projectModal.data}
          onClose={() => setProjectModal({ open: false })}
          onSave={(data) => {
            if (projectModal.data) {
              updateProject(data)
            } else {
              addProject(data)
            }
            setProjectModal({ open: false })
          }}
        />
      )}

      {/* --- MODAL FOR TESTIMONIALS --- */}
      {testimonialModal.open && (
        <TestimonialModalForm
          initial={testimonialModal.data}
          onClose={() => setTestimonialModal({ open: false })}
          onSave={(data) => {
            if (testimonialModal.data) {
              updateTestimonial({ ...data, id: testimonialModal.data.id })
            } else {
              addTestimonial(data)
            }
            setTestimonialModal({ open: false })
          }}
        />
      )}

      {/* --- MODAL FOR BLOGS --- */}
      {blogModal.open && (
        <BlogModalForm
          initial={blogModal.data}
          onClose={() => setBlogModal({ open: false })}
          onSave={(data) => {
            if (blogModal.data) {
              updateBlogPost({ ...data, id: blogModal.data.id })
            } else {
              addBlogPost(data)
            }
            setBlogModal({ open: false })
          }}
        />
      )}

    </div>
  )
}

// --- PROJECT MODAL FORM ---
const ProjectModalForm = ({
  initial,
  onClose,
  onSave,
}: {
  initial?: Project
  onClose: () => void
  onSave: (p: Project) => void
}) => {
  const [title, setTitle] = useState(initial?.title || '')
  const [slug, setSlug] = useState(initial?.slug || '')
  const [category, setCategory] = useState(initial?.category || 'Branding')
  const [year, setYear] = useState(initial?.year || '2024')
  const [client, setClient] = useState(initial?.client || '')
  const [img, setImg] = useState(initial?.img || '/work-1.png')
  const [summary, setSummary] = useState(initial?.summary || '')
  const [challenge, setChallenge] = useState(initial?.challenge || '')
  const [solution, setSolution] = useState(initial?.solution || '')
  const [servicesStr, setServicesStr] = useState(initial?.services ? initial.services.join(', ') : 'Brand Strategy, Visual Identity')
  const [resultsStr, setResultsStr] = useState(initial?.results ? initial.results.join(', ') : '+100% Growth, 50k Users')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const generatedSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    onSave({
      id: initial?.id || String(Math.floor(Math.random() * 90 + 10)),
      title,
      slug: generatedSlug,
      category,
      tag: (category.toLowerCase().includes('logo') ? 'logo' : category.toLowerCase().includes('brochure') ? 'brochure' : 'branding') as any,
      year,
      client,
      img,
      services: servicesStr.split(',').map(s => s.trim()).filter(Boolean),
      summary,
      challenge,
      solution,
      results: resultsStr.split(',').map(r => r.trim()).filter(Boolean),
      gallery: initial?.gallery || [img, '/work-2.png', '/office.png'],
    })
  }

  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal">
        <div className="admin-modal__header">
          <h2 className="admin-modal__title">{initial ? 'Edit Project' : 'Add New Project'}</h2>
          <button onClick={onClose} className="admin-modal__close"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="admin-modal__body">
          <div className="admin-field-row">
            <div className="admin-field">
              <label>Project Title</label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div className="admin-field">
              <label>Slug (URL)</label>
              <input type="text" placeholder="auto-generated if empty" value={slug} onChange={e => setSlug(e.target.value)} />
            </div>
          </div>

          <div className="admin-field-row">
            <div className="admin-field">
              <label>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option value="Branding">Branding</option>
                <option value="Logo">Logo</option>
                <option value="Brochure">Brochure</option>
              </select>
            </div>
            <div className="admin-field">
              <label>Year</label>
              <input type="text" value={year} onChange={e => setYear(e.target.value)} />
            </div>
          </div>

          <div className="admin-field-row">
            <div className="admin-field">
              <label>Client Name</label>
              <input type="text" required value={client} onChange={e => setClient(e.target.value)} />
            </div>
            <div className="admin-field">
              <label>Cover Image URL</label>
              <input type="text" required value={img} onChange={e => setImg(e.target.value)} />
            </div>
          </div>

          <div className="admin-field">
            <label>Short Summary</label>
            <textarea rows={2} required value={summary} onChange={e => setSummary(e.target.value)} />
          </div>

          <div className="admin-field">
            <label>The Challenge</label>
            <textarea rows={3} required value={challenge} onChange={e => setChallenge(e.target.value)} />
          </div>

          <div className="admin-field">
            <label>The Solution & System</label>
            <textarea rows={3} required value={solution} onChange={e => setSolution(e.target.value)} />
          </div>

          <div className="admin-field">
            <label>Services (comma separated)</label>
            <input type="text" value={servicesStr} onChange={e => setServicesStr(e.target.value)} />
          </div>

          <div className="admin-field">
            <label>Key Results (comma separated)</label>
            <input type="text" value={resultsStr} onChange={e => setResultsStr(e.target.value)} />
          </div>

          <div className="admin-modal__footer">
            <button type="button" onClick={onClose} className="admin-btn-cancel">Cancel</button>
            <button type="submit" className="admin-btn-save">Save Project</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// --- TESTIMONIAL MODAL FORM ---
const TestimonialModalForm = ({
  initial,
  onClose,
  onSave,
}: {
  initial?: TestimonialItem
  onClose: () => void
  onSave: (t: Omit<TestimonialItem, 'id'>) => void
}) => {
  const [name, setName] = useState(initial?.name || '')
  const [role, setRole] = useState(initial?.role || '')
  const [quote, setQuote] = useState(initial?.quote || '')
  const [subtext, setSubtext] = useState(initial?.subtext || '')
  const [image, setImage] = useState(initial?.image || '/testimonial-1.jpg')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ name, role, quote, subtext, image })
  }

  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal">
        <div className="admin-modal__header">
          <h2 className="admin-modal__title">{initial ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
          <button onClick={onClose} className="admin-modal__close"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="admin-modal__body">
          <div className="admin-field-row">
            <div className="admin-field">
              <label>Client Name</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="admin-field">
              <label>Role & Company</label>
              <input type="text" required value={role} onChange={e => setRole(e.target.value)} />
            </div>
          </div>

          <div className="admin-field">
            <label>Image URL</label>
            <input type="text" required value={image} onChange={e => setImage(e.target.value)} />
          </div>

          <div className="admin-field">
            <label>Quote (Headline Statement)</label>
            <textarea rows={2} required value={quote} onChange={e => setQuote(e.target.value)} />
          </div>

          <div className="admin-field">
            <label>Subtext (Supporting Details)</label>
            <textarea rows={3} required value={subtext} onChange={e => setSubtext(e.target.value)} />
          </div>

          <div className="admin-modal__footer">
            <button type="button" onClick={onClose} className="admin-btn-cancel">Cancel</button>
            <button type="submit" className="admin-btn-save">Save Testimonial</button>
          </div>
        </form>
      </div>
    </div>
  )
}

// --- BLOG MODAL FORM ---
const BlogModalForm = ({
  initial,
  onClose,
  onSave,
}: {
  initial?: BlogPost
  onClose: () => void
  onSave: (b: Omit<BlogPost, 'id'>) => void
}) => {
  const [title, setTitle] = useState(initial?.title || '')
  const [day, setDay] = useState(initial?.day || '15')
  const [monthYear, setMonthYear] = useState(initial?.monthYear || 'August 2026')
  const [weekday, setWeekday] = useState(initial?.weekday || 'Saturday')
  const [category, setCategory] = useState(initial?.category || 'Branding')
  const [image, setImage] = useState(initial?.image || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800&h=600')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ title, day, monthYear, weekday, category, image })
  }

  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal">
        <div className="admin-modal__header">
          <h2 className="admin-modal__title">{initial ? 'Edit Blog Post' : 'Add Blog Post'}</h2>
          <button onClick={onClose} className="admin-modal__close"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="admin-modal__body">
          <div className="admin-field">
            <label>Post Title</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} />
          </div>

          <div className="admin-field-row">
            <div className="admin-field">
              <label>Day Number (e.g. 12)</label>
              <input type="text" required value={day} onChange={e => setDay(e.target.value)} />
            </div>
            <div className="admin-field">
              <label>Month & Year (e.g. July 2026)</label>
              <input type="text" required value={monthYear} onChange={e => setMonthYear(e.target.value)} />
            </div>
          </div>

          <div className="admin-field-row">
            <div className="admin-field">
              <label>Weekday (e.g. Sunday)</label>
              <input type="text" required value={weekday} onChange={e => setWeekday(e.target.value)} />
            </div>
            <div className="admin-field">
              <label>Category Badge</label>
              <input type="text" required value={category} onChange={e => setCategory(e.target.value)} />
            </div>
          </div>

          <div className="admin-field">
            <label>Image URL</label>
            <input type="text" required value={image} onChange={e => setImage(e.target.value)} />
          </div>

          <div className="admin-modal__footer">
            <button type="button" onClick={onClose} className="admin-btn-cancel">Cancel</button>
            <button type="submit" className="admin-btn-save">Save Blog Post</button>
          </div>
        </form>
      </div>
    </div>
  )
}

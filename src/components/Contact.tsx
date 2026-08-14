import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import './Contact.css'

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email) return
    setSubmitted(true)
  }

  return (
    <section className="contact" id="contact">
      <div className="contact__container">
        
        {/* Left Column — Heading & Direct Info */}
        <div className="contact__left">
          <span className="contact__label">// Get in Touch</span>
          <h2 className="contact__heading">Let's build<br />something great.</h2>

          <p className="contact__subtext">
            Ready to scale? We partner with ambitious leaders to build brands that dominate.
          </p>

          <div className="contact__direct-links">
            <div className="contact__info-block">
              <span className="contact__info-label">Direct Inquiry</span>
              <a href="mailto:hello@watermelonbranding.in" className="contact__info-value">
                hello@watermelonbranding.in
              </a>
            </div>

            <div className="contact__info-block">
              <span className="contact__info-label">WhatsApp</span>
              <a href="https://wa.me/916282021848" target="_blank" rel="noreferrer" className="contact__info-value">
                +91 6282 021 848
              </a>
            </div>

          </div>
        </div>

        {/* Right Column — Minimal Form */}
        <div className="contact__right">
          {submitted ? (
            <div className="contact__success">
              <div className="contact__success-icon">
                <Check size={24} />
              </div>
              <h3>Message Sent</h3>
              <p>Thank you for reaching out. We'll get back to you within 24 hours.</p>
            </div>
          ) : (
            <form className="contact__form" onSubmit={handleSubmit}>
              <div className="contact__field">
                <label htmlFor="name">Your Name</label>
                <input 
                  type="text" 
                  id="name" 
                  placeholder="John Doe" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="contact__field">
                <label htmlFor="email">Email Address</label>
                <input 
                  type="email" 
                  id="email" 
                  placeholder="john@example.com" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="contact__field">
                <label htmlFor="message">Project Details</label>
                <textarea 
                  id="message" 
                  rows={4}
                  placeholder="Tell us about your brand goals..." 
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              <button type="submit" className="contact__submit-btn">
                <span>Send Message</span>
                <ArrowRight size={18} />
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  )
}

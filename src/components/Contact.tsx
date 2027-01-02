import { useState } from 'react'
import { ArrowRight, Check, MessageSquare } from 'lucide-react'
import { trackContact } from '../analytics'
import './Contact.css'

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email) return

    // Construct structured text message for WhatsApp
    const messageLines = [
      `*New Project Inquiry — Watermelon Branding*`,
      ``,
      `*Name:* ${formData.name}`,
      `*Email:* ${formData.email}`,
      `*Project Details:*`,
      `${formData.message || 'N/A'}`,
    ]

    const fullMessage = messageLines.join('\n')
    const encodedMessage = encodeURIComponent(fullMessage)
    const whatsappUrl = `https://wa.me/916282021848?text=${encodedMessage}`

    // Open WhatsApp URL with formatted pre-filled text
    window.open(whatsappUrl, '_blank')
    trackContact('form')
    setSubmitted(true)
  }

  return (
    <section className="contact" id="contact">
      <div className="contact__container">
        
        {/* Left Column — Heading & Direct Info */}
        <div className="contact__left">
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
              <h3>Redirected to WhatsApp</h3>
              <p>Your details have been formatted and loaded into WhatsApp. If it didn't open automatically, click below:</p>
              <a
                href={`https://wa.me/916282021848?text=${encodeURIComponent(
                  `*New Project Inquiry — Watermelon Branding*\n\n*Name:* ${formData.name}\n*Email:* ${formData.email}\n*Project Details:*\n${formData.message || 'N/A'}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="contact__submit-btn"
                style={{ marginTop: '20px', display: 'inline-flex' }}
              >
                <span>Continue in WhatsApp</span>
                <MessageSquare size={18} />
              </a>
            </div>
          ) : (
            <form className="contact__form" onSubmit={handleSubmit}>
              <div className="contact__field">
                <label htmlFor="name">Your name</label>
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
                <label htmlFor="email">Email address</label>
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
                <label htmlFor="message">Project details</label>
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
                <span>Continue in WhatsApp</span>
                <ArrowRight size={18} />
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  )
}

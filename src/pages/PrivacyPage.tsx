import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './ServicePage.css'
import './PrivacyPage.css'

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="services-index privacy">
        <h1 className="services-index__title">Your privacy.</h1>
        <p className="services-index__intro">What this website collects, and what it doesn’t.</p>

        <h2>When you visit</h2>
        <p>
          We use Google Analytics to see how many people visit, which pages they read, roughly where they are, what
          kind of device they use and how they found us. It also tells us when someone taps a WhatsApp or email link.
          It uses cookies to tell one visitor from another. We have turned off its advertising features.
        </p>
        <p>
          Google handles this information for us. You can
          read <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">how Google uses it</a>,
          or stop it with <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noreferrer">Google’s opt-out add-on</a> or
          by blocking cookies in your browser. The website works the same without them.
        </p>
        <p>
          Our fonts come from Google Fonts and the website is hosted by Vercel. Like any web service, both receive your
          IP address when a page loads.
        </p>

        <h2>When you write to us</h2>
        <p>
          The contact form opens WhatsApp with your message filled in. Nothing reaches us until you press send there,
          and the website doesn’t keep a copy. We use what you send on WhatsApp or by email to reply to you and to do
          the work you ask for.
        </p>

        <h2>Questions</h2>
        <p>
          To ask what we hold about you, or to have it corrected or deleted, write
          to <a href="mailto:hello@watermelonbranding.in">hello@watermelonbranding.in</a>.
        </p>
        <p>Last updated 2 January 2027.</p>
      </main>
      <Footer />
    </>
  )
}

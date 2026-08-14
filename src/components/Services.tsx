import { ArrowRight, Image as ImageIcon, Terminal, Video, TrendingUp } from 'lucide-react'
import './Services.css'

const servicesData = [
  {
    id: '01',
    title: 'Brand Strategy',
    description: 'We define the strategic foundation that positions brands for market leadership.',
    icon: ImageIcon,
  },
  {
    id: '02',
    title: 'Web Experiences',
    description: 'We build high-performance web platforms and digital products focused on frictionless user journeys.',
    icon: Terminal,
  },
  {
    id: '03',
    title: 'Creative Growth',
    description: 'We engineer digital ecosystems designed to scale audiences and drive engagement.',
    icon: Video,
  },
  {
    id: '04',
    title: 'Digital Marketing & Social',
    description: 'We execute data-driven performance campaigns, social media growth strategies, and conversion funnels.',
    icon: TrendingUp,
  }
]

export default function Services() {
  return (
    <section className="services" id="services">
      {/* Background Grid Lines (Architectural Aesthetic) */}
      <div className="services__bg-lines">
        <div className="bg-line h-line-1"></div>
        <div className="bg-line h-line-2"></div>
        <div className="bg-line v-line-1"></div>
      </div>

      <div className="services__container">
        <div className="services__layout">
          
          {/* Left Column: Heading */}
          <div className="services__left">
            <div className="services__heading-box">
              <h2 className="services__heading">What Do You Need<br/>We Can Do It</h2>
              <p className="services__description">
                Our team provides end-to-end strategic and creative solutions, tailored to scale your brand and engage your audience across every digital touchpoint.
              </p>
            </div>
          </div>

          {/* Right Column: 2x2 Cards */}
          <div className="services__right">
            <div className="services__cards">
              {servicesData.map((item) => {
                const Icon = item.icon
                return (
                  <div className="service-card" key={item.id}>
                    <div className="service-card__icon">
                      <Icon size={20} strokeWidth={2.5} />
                    </div>
                    <h3 className="service-card__title">{item.title}</h3>
                    <p className="service-card__desc">{item.description}</p>
                    <a href="#contact" className="service-card__link">
                      Get in touch <ArrowRight size={14} />
                    </a>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

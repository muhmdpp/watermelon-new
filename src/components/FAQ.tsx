import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import './FAQ.css'

interface FAQItem {
  id: string
  number: string
  question: string
  answer: string
}

const faqData: FAQItem[] = [
  {
    id: 'faq-1',
    number: '01',
    question: 'What services does Watermelon offer?',
    answer: 'We specialize in holistic brand identities, digital product design (UI/UX), custom web engineering, design systems, and strategic brand positioning. We help growing companies and industry leaders establish commanding market presence.',
  },
  {
    id: 'faq-2',
    number: '02',
    question: 'How long does a typical branding & web design project take?',
    answer: 'A comprehensive brand identity setup usually takes 4 to 6 weeks. A full custom web development project typically spans 6 to 10 weeks depending on complexity, interactive requirements, and integrations.',
  },
  {
    id: 'faq-3',
    number: '03',
    question: 'What is your typical project scope and pricing model?',
    answer: 'We work on both fixed-scope project engagements and ongoing monthly design/development retainers. Our custom project engagements generally start around $5,000 to $15,000 depending on requirements.',
  },
  {
    id: 'faq-4',
    number: '04',
    question: 'Do you handle post-launch support and maintenance?',
    answer: 'Yes. We offer dedicated post-launch support retainers that cover security updates, feature expansions, continuous performance tuning, and ongoing design enhancements so your platform evolves with your business.',
  },
  {
    id: 'faq-5',
    number: '05',
    question: 'Who owns the intellectual property and source code?',
    answer: 'You do. Upon project completion and full payment, 100% of all intellectual property, design assets, Figma files, custom code, and credentials are completely transferred to your team.',
  },
  {
    id: 'faq-6',
    number: '06',
    question: 'How do we kick off a new project together?',
    answer: 'It starts with a quick inquiry via our contact form below or email. We will schedule a 30-minute discovery call to align on your goals, budget, and timeline, followed by a detailed proposal and scope outline.',
  },
]

export default function FAQ() {
  const [openId, setOpenId] = useState<string | null>('faq-1')

  const toggleFAQ = (id: string) => {
    setOpenId((prevId) => (prevId === id ? null : id))
  }

  return (
    <section className="faq" id="faq">
      <div className="faq__container">
        
        {/* Left Column — Heading */}
        <div className="faq__header">
          <span className="faq__label">// Clear Answers</span>
          <h2 className="faq__title">
            Frequently Asked<br />Questions.
          </h2>
          <p className="faq__subtitle">
            Everything you need to know about partnering with Watermelon Branding. Have a specific question? Feel free to reach out directly.
          </p>
        </div>

        {/* Right Column — Accordion List */}
        <div className="faq__accordion">
          {faqData.map((item) => {
            const isOpen = openId === item.id
            return (
              <div
                key={item.id}
                className={`faq__item${isOpen ? ' faq__item--open' : ''}`}
              >
                <button
                  className="faq__question-btn"
                  onClick={() => toggleFAQ(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  id={`faq-header-${item.id}`}
                >
                  <span className="faq__number">{item.number}</span>
                  <span className="faq__question">{item.question}</span>
                  <span className="faq__icon">
                    {isOpen ? <Minus size={20} /> : <Plus size={20} />}
                  </span>
                </button>

                <div
                  id={`faq-answer-${item.id}`}
                  className="faq__answer-wrapper"
                  role="region"
                  aria-labelledby={`faq-header-${item.id}`}
                >
                  <div className="faq__answer-content">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

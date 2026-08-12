import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useDataContext } from '../context/DataContext'
import './Testimonials.css'

gsap.registerPlugin(ScrollTrigger)

export default function Testimonials() {
  const { testimonials } = useDataContext()
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  
  const lastAnimatedIndex = useRef(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Pin the section cleanly when it reaches the center of viewport
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "center center", // Pin when section center aligns with viewport center
        end: "+=1400",          // Scroll distance to cycle through all reviews
        pin: true,              // Lock screen in place
        pinSpacing: true,       // Maintain spacing so page doesn't jump
        onUpdate: (self) => {
          let newIndex = 0
          if (self.progress > 0.33 && self.progress < 0.66) newIndex = 1
          if (self.progress >= 0.66) newIndex = 2
          
          if (testimonials[newIndex]) {
            updateTestimonial(newIndex)
          }
        }
      })
    }, containerRef)

    return () => ctx.revert()
  }, [testimonials])

  const updateTestimonial = (index: number) => {
    if (lastAnimatedIndex.current === index) return
    
    const cardContent = textRef.current
    if (!cardContent) return

    const quote = cardContent.querySelector('.testimonial-card__quote')
    const subtext = cardContent.querySelector('.testimonial-card__subtext')
    const author = cardContent.querySelector('.testimonial-card__author-info')
    const divider = cardContent.querySelector('.testimonial-card__divider')
    const stars = cardContent.querySelectorAll('.testimonial-card__star')

    gsap.to([quote, subtext, divider, author], {
      opacity: 0,
      y: -15,
      duration: 0.15,
      ease: "power2.in"
    })
    
    gsap.to(stars, {
      opacity: 0,
      scale: 0,
      duration: 0.15,
      stagger: 0.02,
      onComplete: () => {
        setActiveIndex(index)
        lastAnimatedIndex.current = index
        
        gsap.set([quote, subtext, divider, author], { opacity: 0, y: 25 })
        gsap.set(stars, { opacity: 0, scale: 0 })
        
        const tl = gsap.timeline()
        tl.to(quote, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power3.out"
        })
        .to(subtext, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power3.out"
        }, "-=0.3")
        .to(divider, {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: "power3.out"
        }, "-=0.3")
        .to(author, {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power3.out"
        }, "-=0.3")
        .to(stars, {
          opacity: 1,
          scale: 1,
          duration: 0.25,
          stagger: 0.05,
          ease: "back.out(2)"
        }, "-=0.25")
      }
    })
  }

  const activeT = testimonials[activeIndex] || testimonials[0]

  if (!activeT) return null

  // Item height (200px) + Gap (20px) = 220px shift per index
  const trackOffset = activeIndex * 220

  return (
    <section className="testimonials" ref={containerRef} id="testimonials">
      <div className="testimonials__container">
        
        {/* Left Column - Fixed Height Window with Scrolling Track */}
        <div className="testimonials__left">
          <div 
            className="testimonials__track"
            style={{ 
              '--active-index': activeIndex,
              transform: `translateY(-${trackOffset}px)` 
            } as React.CSSProperties}
          >
            {testimonials.map((t, i) => (
              <div 
                key={t.id} 
                className={`testimonial-img-wrapper ${i === activeIndex ? 'is-active' : ''}`}
                onClick={() => updateTestimonial(i)}
              >
                <img src={t.image} alt={t.name} />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Pinned Text Card */}
        <div className="testimonials__right">
          <div className="testimonial-card">
            <div className="testimonial-card__quote-mark">“</div>
            
            <div className="testimonial-card__content" ref={textRef}>
              <h3 className="testimonial-card__quote">{activeT.quote}</h3>
              <p className="testimonial-card__subtext">{activeT.subtext}</p>
              
              <hr className="testimonial-card__divider" />

              <div className="testimonial-card__author">
                <div className="testimonial-card__author-info">
                  <h4 className="testimonial-card__name">{activeT.name}</h4>
                  <p className="testimonial-card__role">{activeT.role}</p>
                </div>
                <div className="testimonial-card__stars">
                  {[...Array(5)].map((_, s) => (
                    <span key={s} className="testimonial-card__star">★</span>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}

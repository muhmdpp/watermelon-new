import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Testimonials.css'

gsap.registerPlugin(ScrollTrigger)

const testimonials = [
  {
    id: 1,
    quote: "Our ad campaigns finally speak to the right audience with clarity resulting in high CTR and ROI.",
    subtext: "Trust their work, the strategic foundation they delivered completely transformed our brand presence.",
    name: "Kathrine Katija",
    role: "Marketing Manager, ABC Ad Services",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=600&h=800"
  },
  {
    id: 2,
    quote: "The digital ecosystem they engineered for us scaled our user base by 300% in just six months.",
    subtext: "Their attention to frictionless UX and premium aesthetics sets them apart from any agency we've used.",
    name: "David Chen",
    role: "CEO, TechFlow Solutions",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600&h=800"
  },
  {
    id: 3,
    quote: "Their content creation is unmatched. They perfectly captured our brand voice from day one.",
    subtext: "The visual assets resonate deeply with our target demographic, driving unprecedented engagement.",
    name: "Sarah Williams",
    role: "VP of Brand, StyleCo",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=600&h=800"
  }
]

export default function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  
  const lastAnimatedIndex = useRef(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Pin the section dead-center in the viewport until all 3 reviews cycle through
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "center center", // Pin when section is in the exact center of the screen
        end: "+=1800",          // Scroll distance to cycle through all reviews
        pin: true,              // Lock screen in place
        pinSpacing: true,       // Maintain spacing so page doesn't jump
        onUpdate: (self) => {
          let newIndex = 0
          if (self.progress > 0.33 && self.progress < 0.66) newIndex = 1
          if (self.progress >= 0.66) newIndex = 2
          
          updateTestimonial(newIndex)
        }
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  const updateTestimonial = (index: number) => {
    if (lastAnimatedIndex.current === index) return
    
    const cardContent = textRef.current
    if (!cardContent) return

    // Elements inside the text card to animate with stagger
    const quote = cardContent.querySelector('.testimonial-card__quote')
    const subtext = cardContent.querySelector('.testimonial-card__subtext')
    const author = cardContent.querySelector('.testimonial-card__author-info')
    const divider = cardContent.querySelector('.testimonial-card__divider')
    const stars = cardContent.querySelectorAll('.testimonial-card__star')

    // Fade out current elements quickly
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
        // Update React state to change text
        setActiveIndex(index)
        lastAnimatedIndex.current = index
        
        // Reset positions below before easing in
        gsap.set([quote, subtext, divider, author], { opacity: 0, y: 25 })
        gsap.set(stars, { opacity: 0, scale: 0 })
        
        // Staggered ease-in timeline for new content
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
        // Rapid one-by-one pop animation for stars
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

  const activeT = testimonials[activeIndex]

  // Item height (200px) + Gap (20px) = 220px shift per index
  const trackOffset = activeIndex * 220

  return (
    <section className="testimonials" ref={containerRef} id="testimonials">
      <div className="testimonials__container">
        
        {/* Left Column - Fixed Height Window with Scrolling Track */}
        <div className="testimonials__left">
          <div 
            className="testimonials__track"
            style={{ transform: `translateY(-${trackOffset}px)` }}
          >
            {testimonials.map((t, i) => (
              <div 
                key={t.id} 
                className={`testimonial-img-wrapper ${i === activeIndex ? 'is-active' : ''}`}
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

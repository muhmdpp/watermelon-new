import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Works from '../components/Works'
import Marquee from '../components/Marquee'
import About from '../components/About'
import Services from '../components/Services'
import Testimonials from '../components/Testimonials'
import Journal from '../components/Journal'
import FAQ from '../components/FAQ'
import Contact from '../components/Contact'
import Footer from '../components/Footer'

export default function HomePage() {
  useEffect(() => {
    // Disable native scroll restoration on refresh/reload
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)

    // Initialize Lenis for heavy, fluid, viscous scrolling momentum
    const lenis = new Lenis({
      duration: 1.4, // Viscous inertia duration (1.4s)
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential viscous damping
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    })

    lenis.scrollTo(0, { immediate: true })

    // Connect Lenis scroll events to GSAP ScrollTrigger for seamless pinning
    lenis.on('scroll', ScrollTrigger.update)

    const updateFn = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updateFn)
    gsap.ticker.lagSmoothing(0)

    // Refresh ScrollTrigger positions after Lenis init to prevent section pinning overlaps
    const timer = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 150)

    return () => {
      clearTimeout(timer)
      lenis.destroy()
      gsap.ticker.remove(updateFn)
    }
  }, [])

  return (
    <main>
      <Navbar />
      <Hero />
      <Works />
      <Marquee />
      <About />
      <Services />
      <Testimonials />
      <Contact />
      <Journal />
      <FAQ />
      
      <Footer />
    </main>
  )
}

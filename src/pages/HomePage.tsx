import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Navbar from '../components/Navbar'
import WindowHero from '../components/home/WindowHero'
import StatsPinned from '../components/home/StatsPinned'
import Story from '../components/home/Story'
import WorkStack from '../components/home/WorkStack'
import BrandWall from '../components/home/BrandWall'
import ServicesDark from '../components/home/ServicesDark'
import Voices from '../components/home/Voices'
import JournalDark from '../components/home/JournalDark'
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
      // Hold still while the film loads behind the logo
      prevent: () => document.documentElement.classList.contains('film-loading'),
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
      // Arriving from another page on a link like /#services: go straight there,
      // since the refresh above cancels a smooth scroll and the film is long to scroll past
      const { hash } = window.location
      if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }, 150)

    return () => {
      clearTimeout(timer)
      lenis.destroy()
      gsap.ticker.remove(updateFn)
    }
  }, [])

  return (
    <main>
      <Navbar overScene />
      <WindowHero />
      <StatsPinned />
      <Story />
      <WorkStack />
      <BrandWall />
      <ServicesDark />
      <Voices />
      <JournalDark />
      <FAQ />
      <Contact />
      <Footer />
    </main>
  )
}

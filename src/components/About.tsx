import { useEffect, useRef } from 'react'
import './About.css'

export default function About() {
  const imgWrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = imgWrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let cells: { x: number; y: number; normY: number; order: number }[] = []
    let width = 0
    let height = 0
    
    // The size of the grid blocks (pixels)
    const cellSize = 60

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      width = rect.width
      height = rect.height

      // Handle high-DPI displays (retina screens)
      const dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)

      const cols = Math.ceil(width / cellSize)
      const rows = Math.ceil(height / cellSize)
      
      cells = []
      
      // Only occupy the bottom 35% of the image for the grid effect
      const startRow = Math.floor(rows * 0.65)
      
      for (let i = 0; i < cols; i++) {
        for (let j = startRow; j < rows; j++) {
          // normY: 0 is the top of the grid effect band, 1 is the absolute bottom edge of the image
          const normY = (j - startRow) / (rows - startRow) 
          
          cells.push({
            x: i * cellSize,
            y: j * cellSize,
            normY: normY,
            order: Math.random() // Used for probability check
          })
        }
      }
      
      draw(currentProgress)
    }

    let currentProgress = 0
    let targetProgress = 0
    let rafId = 0

    const lerp = (start: number, end: number, amt: number) => {
      return (1 - amt) * start + amt * end
    }

    const draw = (progress: number) => {
      ctx.clearRect(0, 0, width, height)
      
      // Match the background color of the section below so the image dissolves into it seamlessly
      ctx.fillStyle = '#FFFFFF' 
      
      const size = cellSize + 1 
      
      cells.forEach(cell => {
        // Create a steep gradient density: highly dense at the bottom, sparse at the top of the band.
        // progress scales the overall density as you scroll.
        let probability = Math.pow(cell.normY, 3) * (progress * 1.5)
        probability = Math.min(1, probability)
        
        // If the random order is less than the probability, draw the block (hide the image)
        if (cell.order < probability) {
          ctx.fillRect(cell.x, cell.y, size, size)
        }
      })
    }

    const onScroll = () => {
      const rect = wrap.getBoundingClientRect()
      const viewH = window.innerHeight
      
      // Track the bottom of the image as it scrolls up into view
      // Start effect when the bottom of the image enters the viewport
      const startY = viewH + 100
      // End effect when the bottom of the image reaches 30% up the viewport
      const endY = viewH * 0.3
      
      let p = (startY - rect.bottom) / (startY - endY)
      p = Math.max(0, Math.min(1, p)) 
      
      targetProgress = p
    }

    const tick = () => {
      currentProgress = lerp(currentProgress, targetProgress, 0.08)
      draw(currentProgress)
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    
    // Init
    resize()
    onScroll()
    tick()

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <section className="about" id="about">

      {/* Full-bleed image with Grid Reveal Canvas Overlay */}
      <div className="about__img-wrap" ref={imgWrapRef}>
        <img
          src="/office.png"
          alt="Watermelon Branding studio"
          className="about__img"
        />
        {/* Canvas overlay blocks the image initially */}
        <canvas ref={canvasRef} className="about__reveal-canvas" />
      </div>

      {/* About content */}
      <div className="about__content">
        <div className="about__content-inner">

          {/* Left — massive heading */}
          <div className="about__left">
            <h2 className="about__heading">
              Scaling brands through disciplined design systems.
            </h2>
          </div>

          {/* Right — 4 Data Points Stacked 2x2 Above Paragraph */}
          <div className="about__right">

            <div className="about__stats-grid">
              <div className="about__stat-card">
                <span className="about__stat-num">06</span>
                <span className="about__stat-label">Years Experience</span>
              </div>
              <div className="about__stat-card">
                <span className="about__stat-num">50+</span>
                <span className="about__stat-label">Global Clients</span>
              </div>
              <div className="about__stat-card">
                <span className="about__stat-num">100+</span>
                <span className="about__stat-label">Projects Built</span>
              </div>
              <div className="about__stat-card">
                <span className="about__stat-num">4.9★</span>
                <span className="about__stat-label">Client Rating</span>
              </div>
            </div>

            <p className="about__body">
              Since 2020, Watermelon has operated with a singular focus: transforming ambitious brands into market leaders. We discard unnecessary fluff and fleeting trends in favor of disciplined design architecture. By bridging high-end visual aesthetics with real-world business objectives, we empower forward-thinking companies to build iconic identities that resonate, command attention, and drive long-term commercial value.
            </p>
          </div>

        </div>
      </div>

    </section>
  )
}

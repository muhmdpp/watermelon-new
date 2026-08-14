import { useEffect, useRef } from 'react'

export default function AsciiBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight)

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return
      width = canvas.width = canvas.parentElement.clientWidth
      height = canvas.height = canvas.parentElement.clientHeight
    }

    window.addEventListener('resize', handleResize)

    // Mouse tracking
    let mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      isHovered: false,
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.targetX = e.clientX - rect.left
      mouse.targetY = e.clientY - rect.top
      mouse.isHovered = true
    }

    const handleMouseLeave = () => {
      mouse.isHovered = false
    }

    const parent = canvas.parentElement
    if (parent) {
      parent.addEventListener('mousemove', handleMouseMove)
      parent.addEventListener('mouseleave', handleMouseLeave)
    }

    // Floating Watermelon position state
    let wmX = width * 0.7
    let wmY = height * 0.45

    let time = 0

    // Character set emphasizing W and M (Watermelon Branding)
    const baseChars = ['.', '·', '+', ':', '*', 'w', 'm', 'W', 'M', '░', '▒']

    const render = () => {
      time += 0.015
      const isMobile = width < 768
      const fontSize = isMobile ? 12 : 14

      // Smooth lerp mouse position
      mouse.x += (mouse.targetX - mouse.x) * 0.08
      mouse.y += (mouse.targetY - mouse.y) * 0.08

      // Watermelon position smoothly sways and responds to cursor (centered on mobile)
      const targetWmX = isMobile
        ? width * 0.5 + Math.cos(time * 0.5) * 25
        : mouse.isHovered
        ? mouse.x * 0.4 + width * 0.45
        : width * 0.72 + Math.cos(time * 0.6) * 50

      const targetWmY = isMobile
        ? height * 0.42 + Math.sin(time * 0.7) * 20
        : mouse.isHovered
        ? mouse.y * 0.4 + height * 0.3
        : height * 0.42 + Math.sin(time * 0.8) * 35

      wmX += (targetWmX - wmX) * 0.05
      wmY += (targetWmY - wmY) * 0.05

      ctx.clearRect(0, 0, width, height)
      ctx.font = `${fontSize}px "Space Mono", monospace, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const currentCols = Math.floor(width / fontSize)
      const currentRows = Math.floor(height / fontSize)

      // Watermelon rotation
      const sliceRot = time * 0.25

      // Mobile scales down the wedge dimensions so it doesn't crowd small screens
      const maxRadius = isMobile ? 135 : 240
      const rindInner = isMobile ? 110 : 195

      for (let r = 0; r < currentRows; r++) {
        for (let c = 0; c < currentCols; c++) {
          const x = c * fontSize + fontSize / 2
          const y = r * fontSize + fontSize / 2

          // 1. Distance to mouse for cursor ripple
          const mdx = x - mouse.x
          const mdy = y - mouse.y
          const mDist = Math.sqrt(mdx * mdx + mdy * mdy)
          const mMaxDist = isMobile ? 100 : 180
          let mInfluence = 0
          if (mDist < mMaxDist && !isMobile) {
            mInfluence = Math.pow(1 - mDist / mMaxDist, 2)
          }

          // 2. Watermelon Shape Mathematics (Slice Wedge + Seeds + Rind)
          const wdx = x - wmX
          const wdy = y - wmY
          const wDist = Math.sqrt(wdx * wdx + wdy * wdy)
          let angle = Math.atan2(wdy, wdx) - sliceRot

          // Normalize angle to [-PI, PI]
          while (angle > Math.PI) angle -= Math.PI * 2
          while (angle < -Math.PI) angle += Math.PI * 2

          // 130-degree watermelon wedge arc
          const inSliceWedge = Math.abs(angle) < Math.PI * 0.68

          let isWatermelonRind = false
          let isWatermelonSeed = false
          let isWatermelonCore = false

          if (inSliceWedge && wDist <= maxRadius) {
            if (wDist >= rindInner) {
              isWatermelonRind = true
            } else {
              isWatermelonCore = true
              // Seed pattern mathematical distribution
              const seedVal = Math.sin(wDist * 0.075) * Math.cos(angle * 7)
              if (seedVal > 0.52 && wDist > 35 && wDist < rindInner - 15) {
                isWatermelonSeed = true
              }
            }
          }

          // 3. Character Selection & Shading (Much softer/lighter on mobile)
          let char = '.'
          let color = isMobile ? 'rgba(180, 180, 180, 0.04)' : 'rgba(180, 180, 180, 0.12)'

          if (isWatermelonRind) {
            char = (c + r) % 2 === 0 ? 'W' : 'M'
            color = isMobile
              ? 'rgba(25, 25, 25, 0.22)'
              : `rgba(17, 17, 17, ${0.75 + mInfluence * 0.25})`
          } else if (isWatermelonSeed) {
            char = (c * 7 + r * 13) % 2 === 0 ? 'W' : 'M'
            color = isMobile
              ? 'rgba(10, 10, 10, 0.32)'
              : `rgba(0, 0, 0, ${0.95 + mInfluence * 0.05})`
          } else if (isWatermelonCore) {
            const coreVal = (Math.sin(time * 2 + c * 0.2 + r * 0.2) + 1) / 2
            const coreChars = ['w', 'm', 'W', 'M', '*', '+']
            char = coreChars[Math.floor(coreVal * (coreChars.length - 1))]
            color = isMobile
              ? 'rgba(40, 40, 40, 0.10)'
              : `rgba(35, 35, 35, ${0.32 + mInfluence * 0.45})`
          } else {
            const wave = Math.sin(time * 1.5 + c * 0.12 + r * 0.12) * 0.5 + 0.5
            const combinedVal = Math.min(1, Math.max(0, wave * 0.4 + mInfluence * 0.75))

            if (mInfluence > 0.15 && !isMobile) {
              const rippleChars = ['.', ':', '*', 'w', 'm', 'W', 'M']
              char = rippleChars[Math.floor(combinedVal * (rippleChars.length - 1))]
              color = `rgba(17, 17, 17, ${0.25 + mInfluence * 0.6})`
            } else {
              char = baseChars[Math.floor(combinedVal * (baseChars.length - 1))]
              color = isMobile
                ? `rgba(200, 200, 200, ${0.03 + wave * 0.05})`
                : `rgba(180, 180, 180, ${0.08 + wave * 0.12})`
            }
          }

          ctx.fillStyle = color
          ctx.fillText(char, x, y)
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
      if (parent) {
        parent.removeEventListener('mousemove', handleMouseMove)
        parent.removeEventListener('mouseleave', handleMouseLeave)
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="hero__ascii-bg-canvas"
      aria-hidden="true"
    />
  )
}

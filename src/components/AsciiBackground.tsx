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

    const fontSize = 14
    let time = 0

    // Character set emphasizing W and M (Watermelon Branding)
    const baseChars = ['.', '·', '+', ':', '*', 'w', 'm', 'W', 'M', '░', '▒']

    const render = () => {
      time += 0.015

      // Smooth lerp mouse position
      mouse.x += (mouse.targetX - mouse.x) * 0.08
      mouse.y += (mouse.targetY - mouse.y) * 0.08

      // Watermelon position smoothly sways and responds to cursor
      const targetWmX = mouse.isHovered
        ? mouse.x * 0.4 + width * 0.45
        : width * 0.72 + Math.cos(time * 0.6) * 50
      const targetWmY = mouse.isHovered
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

      for (let r = 0; r < currentRows; r++) {
        for (let c = 0; c < currentCols; c++) {
          const x = c * fontSize + fontSize / 2
          const y = r * fontSize + fontSize / 2

          // 1. Distance to mouse for cursor ripple
          const mdx = x - mouse.x
          const mdy = y - mouse.y
          const mDist = Math.sqrt(mdx * mdx + mdy * mdy)
          const mMaxDist = 180
          let mInfluence = 0
          if (mDist < mMaxDist) {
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
          const maxRadius = 240
          const rindInner = 195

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
              if (seedVal > 0.52 && wDist > 50 && wDist < rindInner - 20) {
                isWatermelonSeed = true
              }
            }
          }

          // 3. Character Selection & Styling
          let char = '.'
          let color = 'rgba(180, 180, 180, 0.12)'

          if (isWatermelonRind) {
            // Outer rind made of W and M in solid dark monochrome
            char = (c + r) % 2 === 0 ? 'W' : 'M'
            color = `rgba(17, 17, 17, ${0.75 + mInfluence * 0.25})`
          } else if (isWatermelonSeed) {
            // Seeds made of bold solid black 'W' and 'M'
            char = (c * 7 + r * 13) % 2 === 0 ? 'W' : 'M'
            color = `rgba(0, 0, 0, ${0.95 + mInfluence * 0.05})`
          } else if (isWatermelonCore) {
            // Flesh zone with monochrome W/M/w/m characters
            const coreVal = (Math.sin(time * 2 + c * 0.2 + r * 0.2) + 1) / 2
            const coreChars = ['w', 'm', 'W', 'M', '*', '+']
            char = coreChars[Math.floor(coreVal * (coreChars.length - 1))]
            color = `rgba(35, 35, 35, ${0.32 + mInfluence * 0.45})`
          } else {
            // Background wave matrix
            const wave = Math.sin(time * 1.5 + c * 0.12 + r * 0.12) * 0.5 + 0.5
            const combinedVal = Math.min(1, Math.max(0, wave * 0.4 + mInfluence * 0.75))

            if (mInfluence > 0.15) {
              // Mouse ripple characters highlight 'W' and 'M' in crisp monochrome
              const rippleChars = ['.', ':', '*', 'w', 'm', 'W', 'M']
              char = rippleChars[Math.floor(combinedVal * (rippleChars.length - 1))]
              color = `rgba(17, 17, 17, ${0.25 + mInfluence * 0.6})`
            } else {
              char = baseChars[Math.floor(combinedVal * (baseChars.length - 1))]
              color = `rgba(180, 180, 180, ${0.08 + wave * 0.12})`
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

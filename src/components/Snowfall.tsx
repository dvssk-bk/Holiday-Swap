import { useEffect, useRef } from 'react'

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  phase: number
  alpha: number
}

/** Мягкий снег на canvas: не перехватывает клики и уважает reduced-motion. */
export default function Snowfall({ density = 1 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let width = 0
    let height = 0
    let dpr = 1
    let flakes: Flake[] = []
    let frame = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(130, Math.round((width / 16) * density))
      flakes = Array.from({ length: count }, () => {
        const r = Math.random() * 1.8 + 0.4
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r,
          speed: r * 0.18 + Math.random() * 0.35,
          drift: Math.random() * 0.4 + 0.08,
          phase: Math.random() * Math.PI * 2,
          alpha: Math.random() * 0.45 + 0.15,
        }
      })
    }

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height)
      for (const flake of flakes) {
        flake.y += flake.speed
        flake.x += Math.sin(time / 2400 + flake.phase) * flake.drift
        if (flake.y > height + 6) {
          flake.y = -6
          flake.x = Math.random() * width
        }
        if (flake.x > width + 6) flake.x = -6
        if (flake.x < -6) flake.x = width + 6

        context.beginPath()
        context.fillStyle = `rgba(238, 243, 250, ${flake.alpha})`
        context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
        context.fill()
      }
      frame = window.requestAnimationFrame(draw)
    }

    resize()
    frame = window.requestAnimationFrame(draw)
    window.addEventListener('resize', resize)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [density])

  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />
}

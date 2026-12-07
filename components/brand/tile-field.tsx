"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

type RGBA = [number, number, number, number]
type Variant = "light" | "dark"

const palettes: Record<Variant, { faint: RGBA; bright: RGBA; glow: string }> = {
  dark: { faint: [255, 255, 255, 0.07], bright: [92, 90, 246, 1], glow: "rgba(112,110,255," },
  light: { faint: [91, 90, 245, 0.1], bright: [84, 80, 240, 1], glow: "rgba(91,90,245," },
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface TileFieldProps {
  cols?: number
  rows?: number
  variant?: Variant
  rotate?: number
  seed?: number
  className?: string
}

/**
 * Cuadrícula de fichas redondeadas que repite el logo. Las fichas se
 * iluminan y crecen cerca del cursor, destellan de forma suave por sí solas
 * y lanzan una onda al hacer clic. Respeta prefers-reduced-motion.
 */
export function TileField({
  cols = 6,
  rows = 6,
  variant = "dark",
  rotate = 0,
  seed = 7,
  className,
}: TileFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const { faint, bright, glow } = palettes[variant]
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const rand = mulberry32(seed)
    const rad = (rotate * Math.PI) / 180
    const count = cols * rows

    const base = new Float32Array(count)
    const phase = new Float32Array(count)
    const twinkle = new Float32Array(count)
    const hover = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const r = rand()
      base[i] = r < 0.45 ? 0 : r < 0.62 ? 1 : r < 0.82 ? 0.5 : 0.18
      phase[i] = rand() * Math.PI * 2
      twinkle[i] = 0.6 + rand() * 1.4
    }

    const pointer = { x: 0, y: 0, active: false }
    const ripples: { x: number; y: number; t0: number }[] = []

    let w = 0
    let h = 0
    let dpr = 1
    let pitch = 0
    let size = 0
    let ox = 0
    let oy = 0
    let rect = canvas.getBoundingClientRect()

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const fit = rotate === 0 ? 0.94 : 0.86
      pitch = Math.min(w / cols, h / rows) * fit
      size = pitch * 0.88
      ox = (w - (cols * pitch - (pitch - size))) / 2
      oy = (h - (rows * pitch - (pitch - size))) / 2
    }

    const toLocal = (clientX: number, clientY: number) => {
      const dx = clientX - (rect.left + rect.width / 2)
      const dy = clientY - (rect.top + rect.height / 2)
      const cos = Math.cos(-rad)
      const sin = Math.sin(-rad)
      return { x: dx * cos - dy * sin + w / 2, y: dx * sin + dy * cos + h / 2 }
    }

    const draw = (now: number, dt: number) => {
      rect = canvas.getBoundingClientRect()
      const p = pointer.active && !reduce ? toLocal(pointer.x, pointer.y) : null

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.translate(w / 2, h / 2)
      ctx.rotate(rad)
      ctx.translate(-w / 2, -h / 2)

      const sigma = pitch * 1.25
      const k = 1 - Math.exp(-dt / 120)
      const rippleWidth = pitch * 0.8

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          const tx = ox + x * pitch
          const ty = oy + y * pitch
          const cx = tx + size / 2
          const cy = ty + size / 2

          let target = 0
          if (p) {
            const dx = p.x - cx
            const dy = p.y - cy
            target = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))
          }
          hover[i] += (target - hover[i]) * k

          let amb = 0
          if (!reduce) {
            amb = 0.12 * (0.5 + 0.5 * Math.sin(now * 0.0011 + phase[i] + x * 0.5 + y * 0.35))
            const tw = Math.sin(now * 0.0006 * twinkle[i] + phase[i] * 3)
            if (tw > 0.82) amb += ((tw - 0.82) / 0.18) * 0.55
          }

          let rip = 0
          for (const r of ripples) {
            const age = now - r.t0
            const dd = Math.hypot(cx - r.x, cy - r.y) - age * 0.55
            rip += Math.exp(-(dd * dd) / (2 * rippleWidth * rippleWidth)) * (1 - age / 1500)
          }

          const level = Math.min(1, Math.max(base[i] + amb, hover[i], rip))
          const lift = Math.max(hover[i], rip)
          const scale = 1 + 0.16 * hover[i] + 0.1 * Math.min(rip, 1) + 0.03 * amb
          const s = size * scale

          const r = faint[0] + (bright[0] - faint[0]) * level
          const g = faint[1] + (bright[1] - faint[1]) * level
          const b = faint[2] + (bright[2] - faint[2]) * level
          const a = faint[3] + (bright[3] - faint[3]) * level

          ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${a.toFixed(3)})`
          if (lift > 0.15 || level > 0.85) {
            ctx.shadowColor = `${glow}${(0.55 * Math.max(lift, 0.5)).toFixed(2)})`
            ctx.shadowBlur = 8 + 26 * lift
          } else {
            ctx.shadowBlur = 0
          }

          ctx.beginPath()
          ctx.roundRect(cx - s / 2, cy - s / 2, s, s, s * 0.3)
          ctx.fill()
        }
      }
      ctx.shadowBlur = 0
    }

    layout()

    if (reduce) {
      draw(0, 16)
      const ro = new ResizeObserver(() => {
        layout()
        draw(0, 16)
      })
      ro.observe(canvas)
      return () => ro.disconnect()
    }

    let raf = 0
    let visible = true
    let last = performance.now()

    const frame = (now: number) => {
      const dt = Math.min(now - last, 64)
      last = now
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].t0 > 1500) ripples.splice(i, 1)
      }
      draw(now, dt)
      raf = visible ? requestAnimationFrame(frame) : 0
    }

    const start = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }
    const onDown = (e: PointerEvent) => {
      onMove(e)
      rect = canvas.getBoundingClientRect()
      const l = toLocal(e.clientX, e.clientY)
      if (l.x >= 0 && l.x <= w && l.y >= 0 && l.y <= h) {
        ripples.push({ x: l.x, y: l.y, t0: performance.now() })
        if (ripples.length > 4) ripples.shift()
      }
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointer.active = false
    }
    const onLeave = () => {
      pointer.active = false
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    document.documentElement.addEventListener("mouseleave", onLeave)

    const ro = new ResizeObserver(layout)
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    io.observe(canvas)

    start()

    return () => {
      cancelAnimationFrame(raf)
      raf = 0
      visible = false
      ro.disconnect()
      io.disconnect()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      document.documentElement.removeEventListener("mouseleave", onLeave)
    }
  }, [cols, rows, variant, rotate, seed])

  return (
    <div aria-hidden className={cn("pointer-events-none relative", className)}>
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  )
}

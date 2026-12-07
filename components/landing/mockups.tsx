"use client"

import { useEffect, useRef, useState } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

const statusStyles = {
  confirmed: "bg-emerald-500/10 text-emerald-700 border-emerald-500/15",
  pending: "bg-amber-500/10 text-amber-700 border-amber-500/20",
} as const

/** true mientras el elemento está visible en pantalla. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView] as const
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  }, [])
  return reduced
}

/* ──────────────────────────────────────────────────────────────
 * Página de reservas del cliente (teléfono).
 * Demo en bucle: elige día → elige hora → confirma → "reservado".
 * ────────────────────────────────────────────────────────────── */

const bookingDays = [
  { d: "Lun", n: 8 },
  { d: "Mar", n: 9 },
  { d: "Mié", n: 10 },
  { d: "Jue", n: 11 },
]
const bookingSlots = ["09:00", "10:30", "12:00", "16:00"]

// Cada paso: día elegido, hora elegida, botón pulsado, reserva hecha.
const bookingSteps = [
  { day: -1, slot: -1, press: false, done: false },
  { day: 1, slot: -1, press: false, done: false },
  { day: 1, slot: 1, press: false, done: false },
  { day: 1, slot: 1, press: true, done: false },
  { day: 1, slot: 1, press: false, done: true },
  { day: 1, slot: 1, press: false, done: true },
]

export function BookingPageMock({ className }: { className?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>()
  const reduced = usePrefersReducedMotion()
  const [step, setStep] = useState(2)

  useEffect(() => {
    if (!inView || reduced) return
    const t = setInterval(() => setStep((s) => (s + 1) % bookingSteps.length), 1150)
    return () => clearInterval(t)
  }, [inView, reduced])

  const s = bookingSteps[step]

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("mx-auto w-64 rounded-[2.25rem] border-[6px] border-ink bg-card p-5 shadow-lift", className)}
    >
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
      <p className="text-sm font-semibold text-foreground">Elige fecha y hora</p>
      <div className="mt-4 grid grid-cols-4 gap-1.5">
        {bookingDays.map((x, i) => (
          <div
            key={x.n}
            className={cn(
              "rounded-xl py-2 text-center transition-all duration-300",
              i === s.day ? "scale-105 bg-primary text-primary-foreground shadow-glow" : "bg-secondary text-foreground",
            )}
          >
            <p className="text-[9px] uppercase opacity-70">{x.d}</p>
            <p className="text-sm font-bold">{x.n}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {bookingSlots.map((t, i) => (
          <div
            key={t}
            className={cn(
              "rounded-full border py-2 text-center text-xs font-semibold transition-all duration-300",
              i === s.slot ? "scale-105 border-primary bg-primary/10 text-primary" : "border-border text-foreground",
            )}
          >
            {t}
          </div>
        ))}
      </div>
      <div
        className={cn(
          "mt-4 flex items-center justify-center gap-1.5 rounded-full py-2.5 text-center text-xs font-semibold transition-all duration-300",
          s.done ? "bg-emerald-500 text-white" : "bg-ink text-ink-foreground",
          s.press && "scale-95",
        )}
      >
        {s.done ? (
          <>
            <Check className="size-3.5" strokeWidth={3} />
            ¡Reserva confirmada!
          </>
        ) : (
          "Confirmar reserva"
        )}
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────────
 * Panel del profesional.
 * Las citas entran una a una y la pendiente pasa a confirmada.
 * ────────────────────────────────────────────────────────────── */

const dashboardRows = [
  { time: "09:00", name: "Luis Herrera", service: "Sesión individual", confirmed: true },
  { time: "10:30", name: "Carmen López", service: "Primera consulta", confirmed: true },
  { time: "12:00", name: "Javier Ruiz", service: "Sesión de pareja", confirmed: false },
  { time: "16:00", name: "Patricia Vega", service: "Sesión individual", confirmed: true },
]

export function DashboardMock() {
  const [ref, inView] = useInView<HTMLDivElement>()
  const reduced = usePrefersReducedMotion()
  const [approved, setApproved] = useState(false)

  // Bucle: la cita pendiente se confirma y luego vuelve a quedar pendiente.
  useEffect(() => {
    if (!inView || reduced) return
    const t = setInterval(() => setApproved((a) => !a), 2600)
    return () => clearInterval(t)
  }, [inView, reduced])

  const confirmedCount = dashboardRows.filter((r) => r.confirmed).length + (approved ? 1 : 0)

  return (
    <div ref={ref} aria-hidden className="overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
      <div className="flex items-center gap-1.5 border-b border-border bg-secondary/60 px-5 py-3.5">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 text-xs font-medium text-muted-foreground">Panel de reservas</span>
      </div>
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-baseline justify-between">
          <p className="font-display text-xl font-bold text-foreground">Hoy</p>
          <p className="text-xs text-muted-foreground">
            4 citas · <span className="font-semibold text-emerald-700">{confirmedCount} confirmadas</span>
          </p>
        </div>
        <div className="divide-y divide-border">
          {dashboardRows.map((r) => {
            const isConfirmed = r.confirmed || approved
            return (
              <div
                key={r.time}
                className="flex items-center gap-3 py-3.5"
              >
                <span className="w-11 text-xs font-bold text-foreground">{r.time}</span>
                <span className="h-8 w-0.5 rounded-full bg-primary/60" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{r.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{r.service}</p>
                </div>
                <span
                  className={cn(
                    "inline-flex min-w-[5.25rem] items-center justify-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-colors duration-500",
                    isConfirmed ? statusStyles.confirmed : statusStyles.pending,
                  )}
                >
                  {isConfirmed ? "Confirmada" : "Pendiente"}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

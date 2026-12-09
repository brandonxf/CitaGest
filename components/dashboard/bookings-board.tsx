"use client"

import { useState } from "react"
import { CalendarDays, Clock, Search } from "lucide-react"
import { BookingActions } from "@/components/dashboard/booking-actions"
import { cn, formatCOP } from "@/lib/utils"

type Status = "pending" | "confirmed" | "cancelled" | "completed"
export type BookingGroup = "upcoming" | "toClose" | "history"

export type BookingItem = {
  id: string
  group: BookingGroup
  status: Status
  clientName: string
  clientEmail: string
  service: string
  price: number
  duration: number
  dayKey: string
  dayLabel: string
  start: string
  end: string
}

const tabs: { key: BookingGroup; label: string; empty: string }[] = [
  { key: "upcoming", label: "Próximas", empty: "No tienes reservas próximas" },
  { key: "toClose", label: "Por cerrar", empty: "No tienes citas pasadas por cerrar" },
  { key: "history", label: "Historial", empty: "Aún no hay citas completadas ni canceladas" },
]

const statuses: Record<Status, { label: string; badge: string; bar: string }> = {
  pending: { label: "Pendiente", badge: "bg-amber-50 text-amber-700", bar: "bg-amber-400" },
  confirmed: { label: "Confirmada", badge: "bg-primary/10 text-primary", bar: "bg-primary" },
  completed: { label: "Completada", badge: "bg-emerald-50 text-emerald-700", bar: "bg-emerald-500" },
  cancelled: { label: "Cancelada", badge: "bg-muted text-muted-foreground", bar: "bg-muted-foreground/40" },
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

export function BookingsBoard({ bookings }: { bookings: BookingItem[] }) {
  const [tab, setTab] = useState<BookingGroup>("upcoming")
  const [query, setQuery] = useState("")

  const term = normalize(query.trim())
  const visible = bookings.filter(
    (b) => b.group === tab && normalize(`${b.clientName} ${b.clientEmail} ${b.service}`).includes(term)
  )
  // Las próximas van de la más cercana a la más lejana; el resto, de la más reciente a la más antigua
  const ordered = tab === "upcoming" ? [...visible].reverse() : visible
  const days = [...new Set(ordered.map((b) => b.dayKey))].map((key) =>
    ordered.filter((b) => b.dayKey === key)
  )

  return (
    <section className="rounded-3xl bg-card p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              aria-pressed={tab === t.key}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                tab === t.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-xs", tab === t.key ? "bg-white/20" : "bg-card")}>
                {bookings.filter((b) => b.group === t.key).length}
              </span>
            </button>
          ))}
        </div>
        <div className="relative lg:w-80">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente o servicio"
            aria-label="Buscar reservas"
            className="h-11 w-full rounded-full bg-muted pl-11 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      </div>

      {days.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CalendarDays className="h-5 w-5" />
          </span>
          <p className="text-sm text-muted-foreground">
            {term ? "Ninguna reserva coincide con la búsqueda." : tabs.find((t) => t.key === tab)!.empty}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {days.map((items) => (
            <div key={items[0].dayKey}>
              <h2 className="text-sm font-semibold text-foreground first-letter:uppercase">{items[0].dayLabel}</h2>
              <ul className="mt-3 space-y-3">
                {items.map((booking) => (
                  <li
                    key={booking.id}
                    className="flex flex-col gap-4 rounded-2xl border p-4 transition-shadow hover:shadow-md md:flex-row md:items-center"
                  >
                    <div className="flex items-center gap-4 md:w-32">
                      <span className={cn("h-12 w-1.5 shrink-0 rounded-full", statuses[booking.status].bar)} />
                      <div>
                        <p className="text-lg font-semibold tracking-tight text-foreground">{booking.start}</p>
                        <p className="text-xs text-muted-foreground">hasta {booking.end}</p>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">{booking.clientName}</p>
                        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", statuses[booking.status].badge)}>
                          {statuses[booking.status].label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{booking.service}</p>
                      <p className="mt-1 flex items-center gap-3 text-sm">
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {booking.duration} min
                        </span>
                        <span className="font-semibold text-primary">{formatCOP(booking.price)}</span>
                      </p>
                    </div>
                    <BookingActions bookingId={booking.id} clientName={booking.clientName} status={booking.status} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

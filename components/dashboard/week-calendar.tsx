"use client"

import { useEffect, useState } from "react"
import { addDays, addWeeks, format, isSameDay, startOfWeek } from "date-fns"
import { es } from "date-fns/locale"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BookingActions } from "@/components/dashboard/booking-actions"
import { cn } from "@/lib/utils"

type CalendarBooking = {
  id: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
  clientName: string
  service: string
  start: string
  end: string
}

const HOUR_HEIGHT = 56

const TONES = {
  pending: "border-amber-400 bg-amber-50 text-amber-900",
  confirmed: "border-primary bg-blue-50 text-blue-900",
  completed: "border-emerald-500 bg-emerald-50 text-emerald-900",
  cancelled: "border-muted-foreground bg-muted text-muted-foreground",
}

const minutes = (date: Date) => date.getHours() * 60 + date.getMinutes()

// Las citas que se cruzan se reparten el ancho de la columna
function layout(items: CalendarBooking[]) {
  const sorted = [...items].sort((a, b) => a.start.localeCompare(b.start))
  const placed: { booking: CalendarBooking; lane: number; lanes: number }[] = []
  let group: typeof placed = []
  let laneEnds: number[] = []

  const closeGroup = () => {
    group.forEach((item) => (item.lanes = laneEnds.length))
    group = []
    laneEnds = []
  }

  for (const booking of sorted) {
    const start = Date.parse(booking.start)
    if (laneEnds.length && laneEnds.every((end) => end <= start)) closeGroup()
    let lane = laneEnds.findIndex((end) => end <= start)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = Date.parse(booking.end)
    const item = { booking, lane, lanes: 1 }
    group.push(item)
    placed.push(item)
  }
  closeGroup()
  return placed
}

export function WeekCalendar({ bookings }: { bookings: CalendarBooking[] }) {
  // La fecha se calcula en el navegador para usar la hora local y no la del servidor
  const [today, setToday] = useState<Date | null>(null)
  const [offset, setOffset] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => setToday(new Date()), [])

  if (!today) return <div className="h-96 animate-pulse rounded-3xl bg-card" />

  const monday = addWeeks(startOfWeek(today, { weekStartsOn: 1 }), offset)
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const byDay = days.map((day) => bookings.filter((b) => isSameDay(new Date(b.start), day)))
  const week = byDay.flat()

  // De 8 a 18 h, ampliado si alguna cita queda por fuera
  const firstHour = Math.min(8, ...week.map((b) => new Date(b.start).getHours()))
  const lastHour = Math.max(18, ...week.map((b) => Math.ceil((minutes(new Date(b.start)) + (Date.parse(b.end) - Date.parse(b.start)) / 60000) / 60)))
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i)
  const selected = week.find((b) => b.id === selectedId)

  const move = (next: number) => {
    setOffset(next)
    setSelectedId(null)
  }

  return (
    <section className="rounded-3xl bg-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {format(days[0], "d MMM", { locale: es })} – {format(days[6], "d MMM yyyy", { locale: es })}
          </h2>
          <p className="text-xs text-muted-foreground">
            {week.length} {week.length === 1 ? "cita" : "citas"} esta semana
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="icon" aria-label="Semana anterior" onClick={() => move(offset - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button type="button" variant="outline" onClick={() => move(0)} disabled={offset === 0}>
            Hoy
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label="Semana siguiente" onClick={() => move(offset + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {selected && (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-semibold">{selected.clientName}</p>
            <p className="text-sm text-muted-foreground">
              {selected.service} · {format(new Date(selected.start), "EEEE d, h:mm a", { locale: es })} –{" "}
              {format(new Date(selected.end), "h:mm a")}
            </p>
          </div>
          <BookingActions bookingId={selected.id} clientName={selected.clientName} status={selected.status} />
        </div>
      )}

      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b pb-2">
            <span />
            {days.map((day) => (
              <div key={day.toISOString()} className="text-center">
                <p className="text-xs capitalize text-muted-foreground">{format(day, "EEE", { locale: es })}</p>
                <p
                  className={cn(
                    "mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
                    isSameDay(day, today) && "bg-primary text-primary-foreground"
                  )}
                >
                  {format(day, "d")}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] pt-3">
            <div>
              {hours.map((hour) => (
                <div key={hour} style={{ height: HOUR_HEIGHT }} className="-translate-y-2 pr-2 text-right text-xs text-muted-foreground">
                  {hour % 12 || 12} {hour < 12 ? "am" : "pm"}
                </div>
              ))}
            </div>
            {byDay.map((items, i) => (
              <div key={days[i].toISOString()} className="relative border-l">
                {hours.map((hour) => (
                  <div key={hour} style={{ height: HOUR_HEIGHT }} className="border-t" />
                ))}
                {layout(items).map(({ booking, lane, lanes }) => {
                  const start = new Date(booking.start)
                  const duration = (Date.parse(booking.end) - Date.parse(booking.start)) / 60000
                  return (
                    <button
                      key={booking.id}
                      type="button"
                      onClick={() => setSelectedId(booking.id)}
                      aria-pressed={selectedId === booking.id}
                      title={`${booking.clientName} · ${booking.service}`}
                      style={{
                        top: ((minutes(start) - firstHour * 60) / 60) * HOUR_HEIGHT,
                        height: Math.max(26, (duration / 60) * HOUR_HEIGHT - 2),
                        left: `calc(${(lane / lanes) * 100}% + 2px)`,
                        width: `calc(${100 / lanes}% - 4px)`,
                      }}
                      className={cn(
                        "absolute overflow-hidden rounded-lg border-l-4 px-1.5 py-1 text-left text-xs leading-tight transition-shadow hover:shadow-md",
                        TONES[booking.status],
                        selectedId === booking.id && "ring-2 ring-primary"
                      )}
                    >
                      <span className="block truncate font-semibold">{booking.clientName}</span>
                      <span className="block truncate opacity-75">
                        {format(start, "h:mm")} · {booking.service}
                      </span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

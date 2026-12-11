import { getCurrentProfessional } from "@/lib/auth"
import { getBookings } from "@/lib/db"
import { WeekCalendar } from "@/components/dashboard/week-calendar"

export default async function CalendarPage() {
  const professional = await getCurrentProfessional()
  if (!professional) return null

  const bookings = (await getBookings(professional.id))
    .filter((b) => b.status !== "cancelled")
    .map((b) => ({
      id: b.id,
      status: b.status,
      clientName: b.client_name,
      service: b.service_name,
      start: new Date(b.start_datetime).toISOString(),
      end: new Date(b.end_datetime).toISOString(),
    }))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Calendario</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Tu semana de un vistazo</p>
      </div>
      <WeekCalendar bookings={bookings} />
    </div>
  )
}

import { getCurrentProfessional } from "@/lib/auth"
import { getBookings } from "@/lib/db"
import { BookingsBoard, type BookingItem } from "@/components/dashboard/bookings-board"
import { format, isSameDay, startOfToday } from "date-fns"
import { es } from "date-fns/locale"

export default async function BookingsPage() {
  const professional = await getCurrentProfessional()
  if (!professional) return null

  const bookings = await getBookings(professional.id)
  const today = startOfToday()

  const items: BookingItem[] = bookings.map((b) => {
    const start = new Date(b.start_datetime)
    const open = b.status === "pending" || b.status === "confirmed"
    return {
      id: b.id,
      group: !open ? "history" : start >= today ? "upcoming" : "toClose",
      status: b.status,
      clientName: b.client_name,
      clientEmail: b.client_email,
      service: b.service_name,
      price: b.service_price,
      duration: b.service_duration,
      dayKey: format(start, "yyyy-MM-dd"),
      dayLabel: format(start, "EEEE d 'de' MMMM 'de' yyyy", { locale: es }),
      start: format(start, "h:mm a"),
      end: format(new Date(b.end_datetime), "h:mm a"),
    }
  })

  const todayCount = bookings.filter(
    (b) => b.status !== "cancelled" && isSameDay(new Date(b.start_datetime), today)
  ).length

  const tiles = [
    { label: "Próximas", value: items.filter((b) => b.group === "upcoming").length },
    { label: "Pendientes de confirmar", value: items.filter((b) => b.group === "upcoming" && b.status === "pending").length },
    { label: "Completadas", value: items.filter((b) => b.status === "completed").length },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Reservas</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Gestiona las citas de tus clientes</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl bg-gradient-to-br from-[oklch(0.5_0.19_264)] to-[oklch(0.3_0.14_264)] p-5 text-white">
          <p className="text-sm text-white/80">Citas de hoy</p>
          <p className="mt-2 text-4xl font-medium tracking-tight">{todayCount}</p>
        </div>
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-3xl bg-card p-5">
            <p className="text-sm text-muted-foreground">{tile.label}</p>
            <p className="mt-2 text-4xl font-medium tracking-tight">{tile.value}</p>
          </div>
        ))}
      </div>

      <BookingsBoard bookings={items} />
    </div>
  )
}

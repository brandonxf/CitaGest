import { getCurrentProfessional } from "@/lib/auth"
import { getClients, getBookings } from "@/lib/db"
import { ClientsDirectory, type ClientSummary } from "@/components/dashboard/clients-directory"
import { formatCOP } from "@/lib/utils"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default async function ClientsPage() {
  const professional = await getCurrentProfessional()
  if (!professional) return null

  const [clients, bookings] = await Promise.all([
    getClients(professional.id),
    getBookings(professional.id),
  ])

  const now = new Date()
  const day = (value: string) => format(new Date(value), "d MMM yyyy", { locale: es })

  // Las reservas vienen de la más nueva a la más antigua
  const summaries: ClientSummary[] = clients.map((client) => {
    const own = bookings.filter((b) => b.client_id === client.id)
    const completed = own.filter((b) => b.status === "completed")
    const next = own
      .filter((b) => new Date(b.start_datetime) >= now && (b.status === "pending" || b.status === "confirmed"))
      .at(-1)
    const last = own.find((b) => new Date(b.start_datetime) < now && b.status !== "cancelled")

    return {
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      notes: client.notes,
      since: day(client.created_at),
      totalBookings: own.length,
      completedBookings: completed.length,
      totalSpent: completed.reduce((sum, b) => sum + (b.service_price || 0), 0),
      next: next ? day(next.start_datetime) : null,
      last: last ? day(last.start_datetime) : null,
      history: own.slice(0, 5).map((b) => ({
        id: b.id,
        service: b.service_name,
        date: format(new Date(b.start_datetime), "d MMM yyyy · h:mm a", { locale: es }),
        status: b.status,
        price: b.service_price,
      })),
    }
  })

  const frequent = summaries.filter((c) => c.totalBookings > 1).length
  const upcoming = summaries.filter((c) => c.next).length
  const revenue = summaries.reduce((sum, c) => sum + c.totalSpent, 0)

  const tiles = [
    { label: "Con cita próxima", value: String(upcoming) },
    { label: "Frecuentes", value: String(frequent) },
    { label: "Ingresos por citas completadas (COP)", value: formatCOP(revenue) },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Clientes</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Conoce a las personas que reservan contigo y su historial
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl bg-gradient-to-br from-[oklch(0.5_0.19_264)] to-[oklch(0.3_0.14_264)] p-5 text-white">
          <p className="text-sm text-white/80">Total de clientes</p>
          <p className="mt-2 text-4xl font-medium tracking-tight">{summaries.length}</p>
        </div>
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-3xl bg-card p-5">
            <p className="text-sm text-muted-foreground">{tile.label}</p>
            <p className="mt-2 text-4xl font-medium tracking-tight">{tile.value}</p>
          </div>
        ))}
      </div>

      <ClientsDirectory clients={summaries} />
    </div>
  )
}

"use client"

import { useState } from "react"
import { CalendarDays, Mail, MessageCircle, Phone, Search, Users } from "lucide-react"
import { cn, formatCOP } from "@/lib/utils"

type Status = "pending" | "confirmed" | "cancelled" | "completed"

export type ClientSummary = {
  id: string
  name: string
  email: string
  phone: string | null
  notes: string | null
  since: string
  totalBookings: number
  completedBookings: number
  totalSpent: number
  next: string | null
  last: string | null
  history: { id: string; service: string; date: string; status: Status; price: number }[]
}

const filters = [
  { key: "all", label: "Todos", match: () => true },
  { key: "upcoming", label: "Con cita próxima", match: (c: ClientSummary) => c.next !== null },
  { key: "frequent", label: "Frecuentes", match: (c: ClientSummary) => c.totalBookings > 1 },
] as const

const statuses: Record<Status, { label: string; className: string }> = {
  pending: { label: "Pendiente", className: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmada", className: "bg-primary/10 text-primary" },
  completed: { label: "Completada", className: "bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelada", className: "bg-muted text-muted-foreground" },
}

const initials = (name: string) =>
  name.trim().split(/\s+/).map((n) => n[0]).join("").slice(0, 2).toUpperCase()

// Los celulares colombianos sin indicativo necesitan el 57 para WhatsApp
const whatsappNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, "")
  return digits.length === 10 && digits.startsWith("3") ? `57${digits}` : digits
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

export function ClientsDirectory({ clients }: { clients: ClientSummary[] }) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-primary/30 px-5 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Users className="h-5 w-5" />
        </span>
        <p className="font-medium text-foreground">Aún no tienes clientes</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Aparecerán aquí cuando recibas tu primera reserva.
        </p>
      </div>
    )
  }

  const match = filters.find((f) => f.key === filter)!.match
  const term = normalize(query.trim())
  const visible = clients.filter(
    (c) => match(c) && normalize(`${c.name} ${c.email} ${c.phone ?? ""}`).includes(term)
  )
  const selected = visible.find((c) => c.id === selectedId) ?? visible[0]

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
      {/* Directorio */}
      <section className="rounded-3xl bg-card p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, correo o teléfono"
            aria-label="Buscar clientes"
            className="h-11 w-full rounded-full bg-muted pl-11 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                filter === f.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="mt-4 space-y-2">
          {visible.map((client) => (
            <li key={client.id}>
              <button
                type="button"
                onClick={() => setSelectedId(client.id)}
                aria-pressed={selected?.id === client.id}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition-colors",
                  selected?.id === client.id ? "border-primary bg-primary/5" : "border-transparent hover:bg-muted/60"
                )}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[oklch(0.5_0.19_264)] to-[oklch(0.3_0.14_264)] text-sm font-semibold text-white">
                  {initials(client.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-foreground">{client.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{client.email}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-sm font-semibold text-primary">{formatCOP(client.totalSpent)}</span>
                  <span className="block text-xs text-muted-foreground">
                    {client.totalBookings} {client.totalBookings === 1 ? "cita" : "citas"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {visible.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">Ningún cliente coincide con la búsqueda.</p>
        )}
      </section>

      {/* Ficha */}
      {selected && (
        <aside className="space-y-4 xl:sticky xl:top-0">
          <div className="rounded-3xl bg-gradient-to-br from-[oklch(0.3_0.14_264)] to-[oklch(0.17_0.08_264)] p-6 text-center text-white">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-2xl font-semibold">
              {initials(selected.name)}
            </span>
            <h2 className="mt-3 text-xl font-semibold">{selected.name}</h2>
            <p className="text-sm text-white/70">Cliente desde {selected.since}</p>
            <p className="mt-3 break-all text-sm text-white/90">{selected.email}</p>
            {selected.phone && <p className="text-sm text-white/90">{selected.phone}</p>}

            <div className="mt-5 flex justify-center gap-2">
              <a
                href={`mailto:${selected.email}`}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-[oklch(0.3_0.14_264)] hover:bg-white/90"
              >
                <Mail className="h-4 w-4" />
                Correo
              </a>
              {selected.phone && (
                <>
                  <a
                    href={`https://wa.me/${whatsappNumber(selected.phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-medium hover:bg-white/25"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${selected.phone.replace(/[^\d+]/g, "")}`}
                    aria-label="Llamar"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-card p-5">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Completadas", String(selected.completedBookings)],
                ["Total pagado", formatCOP(selected.totalSpent)],
                ["Última cita", selected.last ?? "—"],
                ["Próxima cita", selected.next ?? "—"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-muted p-3">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-semibold text-foreground">{value}</dd>
                </div>
              ))}
            </dl>

            {selected.notes && (
              <p className="mt-4 rounded-2xl border border-dashed p-3 text-sm text-muted-foreground">{selected.notes}</p>
            )}

            <h3 className="mt-5 text-sm font-semibold text-foreground">Historial reciente</h3>
            <ul className="mt-2 divide-y">
              {selected.history.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{item.service}</p>
                    <p className="text-xs text-muted-foreground">{item.date}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-medium", statuses[item.status].className)}>
                    {statuses[item.status].label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
    </div>
  )
}

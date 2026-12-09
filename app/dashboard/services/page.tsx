import { cn, formatCOP } from "@/lib/utils"
import { getCurrentProfessional } from "@/lib/auth"
import { getServices } from "@/lib/db"
import { ArrowUpRight, Briefcase, Clock, Plus } from "lucide-react"
import Link from "next/link"

export default async function ServicesPage() {
  const professional = await getCurrentProfessional()
  if (!professional) return null

  const services = await getServices(professional.id)
  const active = services.filter((s) => s.is_active)
  const averagePrice = active.length
    ? active.reduce((sum, s) => sum + s.price_cents, 0) / active.length
    : 0

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Servicios</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Gestiona los servicios que ofreces a tus clientes
          </p>
        </div>
        <Link
          href="/dashboard/services/new"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-[oklch(0.34_0.16_264)] px-6 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Nuevo servicio
        </Link>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-gradient-to-br from-[oklch(0.5_0.19_264)] to-[oklch(0.3_0.14_264)] p-5 text-white">
          <p className="text-sm text-white/80">Servicios activos</p>
          <p className="mt-2 text-4xl font-medium tracking-tight">{active.length}</p>
        </div>
        <div className="rounded-3xl bg-card p-5">
          <p className="text-sm text-muted-foreground">Inactivos</p>
          <p className="mt-2 text-4xl font-medium tracking-tight">{services.length - active.length}</p>
        </div>
        <div className="rounded-3xl bg-card p-5">
          <p className="text-sm text-muted-foreground">Precio promedio (COP)</p>
          <p className="mt-2 text-4xl font-medium tracking-tight">{formatCOP(averagePrice)}</p>
        </div>
      </div>

      {/* Catálogo */}
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {services.map((service) => (
          <Link
            key={service.id}
            href={`/dashboard/services/${service.id}/edit`}
            className={cn(
              "group flex min-h-56 flex-col rounded-3xl bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg",
              !service.is_active && "opacity-70"
            )}
          >
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Briefcase className="h-5 w-5" />
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-foreground/60 transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="h-4 w-4" />
                <span className="sr-only">Editar</span>
              </span>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">{service.name}</h2>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {service.description || "Sin descripción"}
            </p>
            <div className="mt-auto flex items-end justify-between gap-3 pt-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {service.duration_minutes} min
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5",
                    service.is_active ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground"
                  )}
                >
                  {service.is_active ? "Activo" : "Inactivo"}
                </span>
              </div>
              <p className="text-2xl font-semibold tracking-tight text-primary">
                {formatCOP(service.price_cents)}
              </p>
            </div>
          </Link>
        ))}

        <Link
          href="/dashboard/services/new"
          className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-primary/30 p-5 text-primary transition-colors hover:bg-primary/5"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Plus className="h-5 w-5" />
          </span>
          <span className="text-sm font-medium">
            {services.length === 0 ? "Crear mi primer servicio" : "Agregar otro servicio"}
          </span>
        </Link>
      </div>
    </div>
  )
}

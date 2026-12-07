import { getCurrentProfessional } from "@/lib/auth"
import { getBookings, getServices, getClients } from "@/lib/db"
import {
  ArrowUpRight,
  Briefcase,
  CalendarClock,
  Clock,
  Plus,
} from "lucide-react"
import {
  addDays,
  endOfMonth,
  format,
  isAfter,
  isBefore,
  isSameDay,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import { cn, formatCOP } from "@/lib/utils"

const HATCH =
  "repeating-linear-gradient(135deg, oklch(0.75 0.02 250) 0 2px, transparent 2px 7px)"

const STATUS_LABEL = {
  confirmed: "Confirmada",
  pending: "Pendiente",
  completed: "Completada",
  cancelled: "Cancelada",
} as const

const STATUS_STYLE = {
  confirmed: "bg-primary/10 text-primary border-primary/20",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-600 border-red-200",
} as const

const AVATAR_TONES = [
  "bg-[oklch(0.9_0.06_264)] text-[oklch(0.35_0.15_264)]",
  "bg-[oklch(0.92_0.05_200)] text-[oklch(0.35_0.1_220)]",
  "bg-[oklch(0.92_0.05_300)] text-[oklch(0.38_0.13_300)]",
  "bg-[oklch(0.93_0.05_80)] text-[oklch(0.4_0.1_70)]",
]

const SERVICE_TONES = [
  "bg-primary/10 text-primary",
  "bg-[oklch(0.92_0.05_200)] text-[oklch(0.4_0.1_220)]",
  "bg-[oklch(0.92_0.05_300)] text-[oklch(0.42_0.13_300)]",
  "bg-[oklch(0.93_0.05_80)] text-[oklch(0.45_0.1_70)]",
  "bg-[oklch(0.92_0.05_165)] text-[oklch(0.42_0.1_165)]",
]

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default async function DashboardPage() {
  const professional = await getCurrentProfessional()
  if (!professional) return null

  const [bookings, services, clients] = await Promise.all([
    getBookings(professional.id),
    getServices(professional.id),
    getClients(professional.id),
  ])

  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)
  const active = bookings.filter((b) => b.status !== "cancelled")

  const upcoming = active
    .filter((b) => isAfter(new Date(b.start_datetime), now))
    .sort((a, b) => +new Date(a.start_datetime) - +new Date(b.start_datetime))
  const today = active.filter((b) => isSameDay(new Date(b.start_datetime), now))
  const thisMonth = active.filter((b) => {
    const d = new Date(b.start_datetime)
    return isAfter(d, monthStart) && isBefore(d, monthEnd)
  })

  const revenue = thisMonth
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((s, b) => s + (b.service_price || 0), 0)
  const pendingRevenue = thisMonth
    .filter((b) => b.status === "pending")
    .reduce((s, b) => s + (b.service_price || 0), 0)

  const activeServices = services.filter((s) => s.is_active)

  // Weekly analytics (Mon–Sun, current week)
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(weekStart, i)
    return {
      label: format(day, "EEEEE", { locale: es }).toUpperCase(),
      count: active.filter((b) => isSameDay(new Date(b.start_datetime), day)).length,
      isToday: isSameDay(day, now),
    }
  })
  const maxCount = Math.max(...week.map((d) => d.count), 1)
  const weekTotal = week.reduce((s, d) => s + d.count, 0)

  // Month progress
  const completed = thisMonth.filter((b) => b.status === "completed").length
  const confirmed = thisMonth.filter((b) => b.status === "confirmed").length
  const pending = thisMonth.filter((b) => b.status === "pending").length
  const total = completed + confirmed + pending
  const pct = (n: number) => (total ? (n / total) * 100 : 0)
  const completedPct = pct(completed)
  const confirmedPct = pct(confirmed)
  const pendingPct = pct(pending)

  const recent = [...bookings]
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
    .slice(0, 4)

  const next = upcoming[0]

  const stats = [
    {
      title: "Citas hoy",
      value: today.length,
      note: `${today.filter((b) => b.status === "confirmed").length} confirmadas`,
      href: "/dashboard/bookings",
    },
    {
      title: "Próximas citas",
      value: upcoming.length,
      note: `${thisMonth.length} en ${format(now, "MMMM", { locale: es })}`,
      href: "/dashboard/bookings",
    },
    {
      title: "Servicios activos",
      value: activeServices.length,
      note: `${services.length} en total`,
      href: "/dashboard/services",
    },
    {
      title: "Clientes",
      value: clients.length,
      note: "Registrados",
      href: "/dashboard/clients",
    },
  ]

  const R = 90
  const ARC = Math.PI * R // half-circle length
  const seg = (p: number) => (p / 100) * ARC

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm capitalize text-muted-foreground">
            {format(now, "EEEE, d 'de' MMMM", { locale: es })} · Hola, {professional.name.replace(/^(dra?\.?)\s+/i, "").split(" ")[0]}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard/bookings"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-primary to-[oklch(0.34_0.16_264)] px-6 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Ver reservas
          </Link>
          <Link
            href={`/${professional.slug}`}
            target="_blank"
            className="inline-flex h-12 items-center rounded-full border border-primary px-6 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
          >
            Mi página
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <Link
            key={s.title}
            href={s.href}
            className={cn(
              "group relative overflow-hidden rounded-3xl p-5 transition-shadow hover:shadow-md",
              i === 0
                ? "bg-gradient-to-br from-[oklch(0.5_0.19_264)] to-[oklch(0.3_0.14_264)] text-white"
                : "bg-card text-foreground"
            )}
          >
            {i === 0 && (
              <div className="pointer-events-none absolute -left-6 top-10 h-28 w-28 rounded-full bg-white/15 blur-2xl" />
            )}
            <div className="relative flex items-start justify-between">
              <p className={cn("text-base font-medium", i === 0 ? "text-white" : "text-foreground")}>
                {s.title}
              </p>
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full transition-transform group-hover:rotate-12",
                  i === 0 ? "bg-white text-primary" : "border border-foreground/70"
                )}
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <p className="relative mt-3 text-5xl font-medium tracking-tight">{s.value}</p>
            <p
              className={cn(
                "relative mt-3 text-xs",
                i === 0 ? "text-white/80" : "text-primary"
              )}
            >
              {s.note}
            </p>
          </Link>
        ))}
      </div>

      {/* Analytics / Reminder / Services */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="rounded-3xl bg-card p-5 xl:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium">Citas de la semana</h2>
            <span className="text-xs text-muted-foreground">{weekTotal} en total</span>
          </div>
          <div className="mt-6 flex h-44 items-end justify-between gap-2 sm:gap-3">
            {week.map((d, i) => {
              const h = d.count === 0 ? 55 : 35 + (d.count / maxCount) * 65
              const isMax = d.count > 0 && d.count === maxCount && !d.isToday
              return (
                <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    {d.count > 0 && (
                      <span className="absolute left-1/2 z-10 -translate-x-1/2 rounded bg-muted px-1.5 text-[10px] font-medium text-foreground"
                        style={{ bottom: `calc(${h}% + 4px)` }}>
                        {d.count}
                      </span>
                    )}
                    <div
                      className={cn(
                        "w-full max-w-12 rounded-full",
                        d.count === 0 && "border border-foreground/10",
                        d.isToday && d.count > 0 && "bg-[oklch(0.7_0.13_255)]",
                        isMax && "bg-[oklch(0.28_0.12_264)]",
                        d.count > 0 && !d.isToday && !isMax && "bg-primary"
                      )}
                      style={{
                        height: `${h}%`,
                        backgroundImage: d.count === 0 ? HATCH : undefined,
                      }}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-xs",
                      d.isToday ? "font-semibold text-primary" : "text-muted-foreground"
                    )}
                  >
                    {d.label}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="flex flex-col rounded-3xl bg-card p-5 xl:col-span-3">
          <h2 className="text-base font-medium">Recordatorio</h2>
          {next ? (
            <>
              <p className="mt-5 text-2xl font-medium leading-tight text-primary">
                {next.service_name} con {next.client_name}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {isSameDay(new Date(next.start_datetime), now)
                  ? "Hoy"
                  : format(new Date(next.start_datetime), "EEE d MMM", { locale: es })}{" "}
                · {format(new Date(next.start_datetime), "HH:mm")} -{" "}
                {format(new Date(next.end_datetime), "HH:mm")}
              </p>
            </>
          ) : (
            <p className="mt-5 text-lg text-muted-foreground">No tienes citas próximas</p>
          )}
          <Link
            href="/dashboard/bookings"
            className="mt-auto inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-[oklch(0.34_0.16_264)] text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <CalendarClock className="h-4 w-4" />
            Ver reservas
          </Link>
        </section>

        <section className="rounded-3xl bg-card p-5 xl:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium">Servicios</h2>
            <Link
              href="/dashboard/services/new"
              className="inline-flex h-8 items-center gap-1 rounded-full border border-primary px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/5"
            >
              <Plus className="h-3 w-3" /> Nuevo
            </Link>
          </div>
          {activeServices.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">Aún no tienes servicios activos</p>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {activeServices.slice(0, 5).map((s, i) => (
                <li key={s.id} className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      SERVICE_TONES[i % SERVICE_TONES.length]
                    )}
                  >
                    <Briefcase className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{s.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {s.duration_minutes} min · {formatCOP(s.price_cents)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent / Progress / Revenue */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section className="rounded-3xl bg-card p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium">Reservas recientes</h2>
            <Link
              href="/dashboard/bookings"
              className="inline-flex h-8 items-center rounded-full border border-primary px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/5"
            >
              Ver todas
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">Todavía no hay reservas</p>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {recent.map((b, i) => (
                <li key={b.id} className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                      AVATAR_TONES[i % AVATAR_TONES.length]
                    )}
                  >
                    {initials(b.client_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{b.client_name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {b.service_name} ·{" "}
                      {format(new Date(b.start_datetime), "d MMM, HH:mm", { locale: es })}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded border px-2 py-0.5 text-[10px] font-medium",
                      STATUS_STYLE[b.status]
                    )}
                  >
                    {STATUS_LABEL[b.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-card p-5 xl:col-span-4">
          <h2 className="text-base font-medium">Progreso del mes</h2>
          <div className="relative mx-auto mt-4 w-full max-w-[260px]">
            <svg viewBox="0 0 200 110" className="w-full overflow-visible">
              <defs>
                <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="7" height="7" fill="transparent" />
                  <rect width="2.5" height="7" fill="oklch(0.75 0.02 250)" />
                </pattern>
              </defs>
              <path
                d="M 10 100 A 90 90 0 0 1 190 100"
                fill="none"
                stroke="oklch(0.95 0.005 250)"
                strokeWidth="26"
              />
              {total > 0 && (
                <>
                  <path
                    d="M 10 100 A 90 90 0 0 1 190 100"
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="26"
                    strokeDasharray={`${seg(completedPct)} ${ARC}`}
                  />
                  <path
                    d="M 10 100 A 90 90 0 0 1 190 100"
                    fill="none"
                    stroke="oklch(0.28 0.12 264)"
                    strokeWidth="26"
                    strokeDasharray={`${seg(confirmedPct)} ${ARC}`}
                    strokeDashoffset={-seg(completedPct)}
                  />
                  <path
                    d="M 10 100 A 90 90 0 0 1 190 100"
                    fill="none"
                    stroke="url(#hatch)"
                    strokeWidth="26"
                    strokeDasharray={`${seg(pendingPct)} ${ARC}`}
                    strokeDashoffset={-seg(completedPct + confirmedPct)}
                  />
                </>
              )}
            </svg>
            <div className="absolute inset-x-0 bottom-0 text-center">
              <p className="text-4xl font-medium tracking-tight">{Math.round(completedPct)}%</p>
              <p className="text-xs text-muted-foreground">Citas completadas</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-primary" /> Completadas
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[oklch(0.28_0.12_264)]" /> Confirmadas
            </span>
            <span className="flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full" style={{ backgroundImage: HATCH }} /> Pendientes
            </span>
          </div>
        </section>

        <section className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.3_0.14_264)] to-[oklch(0.17_0.08_264)] p-5 text-white xl:col-span-3">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border-[22px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full border-[18px] border-white/5" />
          <h2 className="relative text-base font-medium">Ingresos del mes</h2>
          <div className="relative py-4 text-center">
            <p className="text-4xl font-medium tracking-tight">{formatCOP(revenue)}</p>
            <p className="mt-1 text-xs text-white/60">COP · {format(now, "MMMM", { locale: es })}</p>
          </div>
          <div className="relative flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
            <span className="flex items-center gap-2 text-xs text-white/80">
              <Clock className="h-4 w-4" /> Pendiente de cobro
            </span>
            <span className="text-sm font-medium">{formatCOP(pendingRevenue)}</span>
          </div>
        </section>
      </div>
    </div>
  )
}

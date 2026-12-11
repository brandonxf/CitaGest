import Link from "next/link"
import {
  Activity, Apple, ArrowRight, Brain, Briefcase, CalendarClock, Check, Globe,
  Play, Scale, Shield, Star, Stethoscope, Target, Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/brand/logo"
import { Eyebrow } from "@/components/brand/eyebrow"
import { HeroKnot } from "@/components/brand/hero-knot"
import { TileField } from "@/components/brand/tile-field"
import { SiteHeader } from "@/components/landing/site-header"
import { ScrollReveal } from "@/components/landing/scroll-reveal"
import { BookingPageMock, DashboardMock } from "@/components/landing/mockups"

const professions = [
  { icon: Brain, label: "Psicólogos" },
  { icon: Activity, label: "Fisioterapeutas" },
  { icon: Apple, label: "Nutricionistas" },
  { icon: Stethoscope, label: "Dentistas" },
  { icon: Target, label: "Coaches" },
  { icon: Scale, label: "Abogados" },
]

const features = [
  {
    icon: CalendarClock,
    title: "Agenda y disponibilidad",
    description: "Define tus horarios semanales y recibe reservas sin choques ni dobles citas.",
  },
  {
    icon: Globe,
    title: "Tu página de reservas",
    description: "Un enlace propio para compartir donde tus clientes agendan solos, a cualquier hora.",
  },
  {
    icon: Briefcase,
    title: "Servicios y precios",
    description: "Configura cada servicio con su duración y su precio, y actívalo cuando quieras.",
  },
  {
    icon: Users,
    title: "Clientes en un solo lugar",
    description: "Historial de citas y datos de contacto de cada persona que reserva contigo.",
  },
]

const panelBenefits = [
  "Confirma, cancela y completa citas en un clic",
  "Horarios semanales, con varios turnos por día",
  "Varios servicios con precio y duración propios",
  "Historial de clientes sin hojas de cálculo",
]

const bookingBenefits = [
  "Tu enlace personalizado, listo para compartir",
  "Tus clientes reservan sin crear cuenta",
  "Funciona perfecto en móvil y escritorio",
]

const testimonials = [
  {
    name: "Dra. Sofía Ramírez",
    role: "Psicóloga clínica",
    avatar: "SR",
    text: "Desde que uso CitaGest mis ausencias bajaron un 70%. El sistema es tan intuitivo que mis pacientes lo usan sin ayuda.",
  },
  {
    name: "Carlos Mendoza",
    role: "Fisioterapeuta",
    avatar: "CM",
    text: "Recuperé 3 horas diarias que antes perdía en llamadas para agendar. Ahora las dedico a mis pacientes.",
  },
  {
    name: "Lic. Ana Torres",
    role: "Nutricionista",
    avatar: "AT",
    text: "La integración de pagos fue un cambio radical. Cero cancelaciones de último momento desde que cobro al reservar.",
  },
]

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="mt-8 space-y-3.5">
      {items.map((b) => (
        <li key={b} className="flex items-start gap-3 text-sm text-foreground">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="size-3" strokeWidth={3} />
          </span>
          {b}
        </li>
      ))}
    </ul>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <ScrollReveal />

      <main>
        {/* ── HERO ── */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="bg-hero-glow pointer-events-none absolute inset-0" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-14 lg:min-h-[36rem] lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-28 lg:pt-20">
            <div className="relative z-10">
              <h1 className="animate-slide-up text-5xl font-bold leading-[0.98] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Citas que
                <br />
                se agendan <span className="text-primary">solas.</span>
              </h1>

              <p className="animate-slide-up delay-150 mt-7 max-w-md text-lg leading-relaxed text-muted-foreground">
                Configura tu agenda, comparte tu enlace y deja que tus clientes reserven a cualquier hora. Tú solo atiendes.
              </p>

              <div className="animate-slide-up delay-225 mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Button asChild size="lg">
                  <Link href="/register">
                    Crear mi cuenta
                    <ArrowRight />
                  </Link>
                </Button>
                <a
                  href="#producto"
                  className="group inline-flex items-center gap-3 rounded-full py-1 pr-3 text-sm font-medium text-foreground"
                >
                  <span className="flex size-12 items-center justify-center rounded-full border border-input bg-card shadow-soft transition-colors group-hover:border-primary/40 group-hover:text-primary">
                    <Play className="size-4 fill-current" />
                  </span>
                  Ver cómo funciona
                </a>
              </div>

              <p className="animate-slide-up delay-300 mt-6 text-sm text-muted-foreground">
                Gratis para empezar · Sin tarjeta de crédito
              </p>
            </div>

            {/* Forma 3D protagonista: en escritorio ocupa el lado derecho y se corta con el marco */}
            <div className="animate-fade-in delay-150 relative -mx-6 h-[22rem] sm:h-[28rem] lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:h-auto lg:w-[60%]">
              <div aria-hidden className="absolute inset-[10%] rounded-full bg-[oklch(0.84_0.08_282/0.7)] blur-3xl" />
              <HeroKnot
                className="absolute inset-0 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_24%),linear-gradient(to_top,transparent,#000_18%),linear-gradient(to_bottom,transparent,#000_16%)] [-webkit-mask-composite:source-in] [-webkit-mask-image:linear-gradient(to_right,transparent,#000_24%),linear-gradient(to_top,transparent,#000_18%),linear-gradient(to_bottom,transparent,#000_16%)] lg:[mask-image:linear-gradient(to_right,transparent,#000_28%),linear-gradient(to_top,transparent,#000_16%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent,#000_28%),linear-gradient(to_top,transparent,#000_16%)]"
              />
            </div>
          </div>
        </section>

        {/* ── PROFESIONES ── */}
        <section aria-label="Pensado para" className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-4 border-y border-border/70 py-7 sm:justify-between">
            {professions.map(({ icon: Icon, label }, i) => (
              <div key={label} className="flex items-center">
                {i > 0 && <span aria-hidden className="mr-2 hidden h-6 w-px bg-border sm:block" />}
                <span className="group flex cursor-default items-center gap-2.5 px-4 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
                  <Icon className="size-5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:text-primary" />
                  {label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── FUNCIONES (lista, sin tarjetas) ── */}
        <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow>Qué incluye</Eyebrow>
              <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                Todo lo que necesitas para{" "}
                <span className="text-primary">tu agenda.</span>
              </h2>
              <p className="mt-5 max-w-sm text-muted-foreground">
                De la primera reserva al historial de cada cliente, sin herramientas sueltas ni hojas de cálculo.
              </p>
            </div>

            <ol className="divide-y divide-border border-y border-border">
              {features.map(({ icon: Icon, title, description }, i) => (
                <li key={title} className="group grid grid-cols-[2.5rem_1fr] gap-x-4 py-8 sm:grid-cols-[3.5rem_1fr]">
                  <span className="font-display pt-1 text-sm font-semibold text-primary">0{i + 1}</span>
                  <div className="transition-transform duration-300 group-hover:translate-x-1.5">
                    <h3 className="flex items-center gap-3 text-xl font-semibold tracking-tight text-foreground">
                      {title}
                      <Icon className="size-5 text-muted-foreground/50 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:text-primary" />
                    </h3>
                    <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── PRODUCTO: panel ── */}
        <section id="producto" className="mx-auto max-w-7xl scroll-mt-20 px-6 pb-24 lg:pb-32">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <Eyebrow>Para ti</Eyebrow>
              <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                Un panel <span className="text-primary">hecho a tu medida.</span>
              </h2>
              <p className="mt-5 max-w-md text-muted-foreground">
                Menos administración, más tiempo para tus clientes. Todo lo importante de tu día, de un vistazo.
              </p>
              <CheckList items={panelBenefits} />
              <Button asChild className="mt-9">
                <Link href="/register">
                  Empezar ahora
                  <ArrowRight />
                </Link>
              </Button>
            </div>

            <div className="relative">
              <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-primary/10 blur-3xl" />
              <DashboardMock />
            </div>
          </div>
        </section>

        {/* ── PRODUCTO: página de reservas ── */}
        <section className="mx-auto max-w-7xl px-6 pb-24 lg:pb-32">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="relative order-last lg:order-first">
              <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl" />
              <BookingPageMock />
            </div>

            <div>
              <Eyebrow>Para tus clientes</Eyebrow>
              <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                Reservar es tan fácil como <span className="text-primary">elegir una hora.</span>
              </h2>
              <p className="mt-5 max-w-md text-muted-foreground">
                Tus clientes escogen servicio, día y horario libre, y listo. Sin llamadas ni mensajes de ida y vuelta.
              </p>
              <CheckList items={bookingBenefits} />
            </div>
          </div>
        </section>

        {/* ── TESTIMONIOS ── */}
        <section id="testimonials" className="mx-auto max-w-7xl scroll-mt-20 px-6 pb-24 lg:pb-32">
          <div>
            <Eyebrow>Testimonios</Eyebrow>
            <h2 className="mt-5 max-w-lg text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              Lo que dicen <span className="text-primary">nuestros usuarios.</span>
            </h2>
          </div>

          <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
            {testimonials.map((t) => (
              <figure key={t.name} className="flex flex-col md:px-8 md:first:pl-0 md:last:pr-0">
                <div className="flex gap-0.5" aria-label="5 de 5 estrellas">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="size-4 fill-primary text-primary" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 text-lg leading-relaxed text-foreground">
                  “{t.text}”
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-full bg-accent text-sm font-bold text-primary">
                    {t.avatar}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{t.name}</span>
                    <span className="block text-xs text-muted-foreground">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ── PRECIOS (columnas, sin cajas) ── */}
        <section id="pricing" className="mx-auto max-w-7xl scroll-mt-20 px-6 pb-24 lg:pb-32">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <Eyebrow>Planes</Eyebrow>
              <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                Precios simples y <span className="text-primary">transparentes.</span>
              </h2>
              <p className="mt-5 max-w-xs text-muted-foreground">
                Sin sorpresas ni comisiones ocultas. Escala cuando estés listo.
              </p>
              <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="size-4 text-primary" />
                Garantía de devolución de 14 días
              </p>
            </div>

            <div className="grid gap-12 sm:grid-cols-2 sm:gap-10">
              <div className="flex flex-col border-t border-border pt-7">
                <h3 className="text-lg font-semibold tracking-tight">Starter</h3>
                <p className="mt-1 text-sm text-muted-foreground">Para comenzar sin riesgo</p>
                <p className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-bold tracking-tight">$0</span>
                  <span className="text-sm text-muted-foreground">para siempre</span>
                </p>
                <ul className="mt-7 flex-1 space-y-3">
                  {["Hasta 20 reservas / mes", "1 servicio configurable", "Página de reservas básica", "Notificaciones por correo"].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <Check className="size-4 shrink-0 text-primary" strokeWidth={3} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" className="mt-8 w-full">
                  <Link href="/register">Comenzar gratis</Link>
                </Button>
              </div>

              <div className="flex flex-col border-t-2 border-primary pt-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold tracking-tight">Pro</h3>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    Más popular
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">Para profesionales serios</p>
                <p className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-bold tracking-tight">$49.900</span>
                  <span className="text-sm text-muted-foreground">COP / mes</span>
                </p>
                <ul className="mt-7 flex-1 space-y-3">
                  {[
                    "Reservas y clientes ilimitados",
                    "Servicios ilimitados",
                    "Pagos con Stripe integrado",
                    "Recordatorios SMS y WhatsApp",
                    "Analítica avanzada",
                    "Dominio personalizado",
                    "Soporte prioritario",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <Check className="size-4 shrink-0 text-primary" strokeWidth={3} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild className="mt-8 w-full">
                  <Link href="/register">Elegir Pro</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA FINAL ── */}
        <section className="mx-auto max-w-7xl px-6 pb-24">
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-8 py-16 text-ink-foreground sm:px-14 lg:py-20">
            <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-[32rem] rounded-full bg-primary/30 blur-3xl" />
            <TileField variant="dark" rotate={6} cols={6} rows={6} seed={7} className="absolute -right-12 top-1/2 hidden size-[30rem] -translate-y-1/2 lg:block" />
            <div className="relative max-w-xl">
              <h2 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                Empieza hoy.
                <br />
                <span className="text-[#a9c4ff]">Tu agenda te lo agradecerá.</span>
              </h2>
              <p className="mt-5 max-w-md text-lg opacity-70">
                Crea tu cuenta en minutos y comparte tu enlace de reservas con tus clientes.
              </p>
              <Button asChild variant="brand" size="lg" className="mt-9">
                <Link href="/register">
                  Crear mi cuenta gratis
                  <ArrowRight />
                </Link>
              </Button>
              <p className="mt-4 text-sm opacity-50">Sin tarjeta · Cancela cuando quieras</p>
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-9 sm:flex-row">
          <Logo textClassName="text-base" />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} CitaGest. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Privacidad
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Términos
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

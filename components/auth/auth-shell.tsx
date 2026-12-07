import Link from "next/link"
import { ArrowLeft, Clock, Shield, Users } from "lucide-react"
import { Logo } from "@/components/brand/logo"
import { TileField } from "@/components/brand/tile-field"

const perks = [
  { icon: Clock, label: "Reservas disponibles las 24 horas" },
  { icon: Users, label: "Tus clientes agendan sin crear cuenta" },
  { icon: Shield, label: "Contraseñas cifradas y sesión segura" },
]

interface AuthShellProps {
  title: React.ReactNode
  subtitle: string
  alternate: { text: string; linkText: string; href: string }
  footnote?: React.ReactNode
  children: React.ReactNode
}

export function AuthShell({ title, subtitle, alternate, footnote, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[5fr_6fr] lg:gap-4 lg:p-4">
      {/* Panel de marca — solo escritorio */}
      <aside className="relative hidden overflow-hidden rounded-3xl bg-ink p-10 text-ink-foreground lg:sticky lg:top-4 lg:flex lg:h-[calc(100vh-2rem)] lg:flex-col xl:p-12">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-[30rem] rounded-full bg-primary/35 blur-3xl" />
        <Logo textClassName="text-white" className="relative w-fit" />

        {/* Zona propia para los tiles: nunca queda detrás del texto */}
        <div className="relative my-6 min-h-0 flex-1">
          <TileField variant="dark" rotate={-6} cols={7} rows={4} seed={3} className="absolute inset-0" />
        </div>

        <div className="relative max-w-sm">
          <h2 className="text-4xl font-bold leading-[1.05] tracking-tight xl:text-5xl">
            Tu agenda,
            <br />
            <span className="text-[#c4c3ff]">siempre bajo control.</span>
          </h2>
          <ul className="mt-8 space-y-3.5">
            {perks.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-white/80">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07]">
                  <Icon className="size-4 text-white/80" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Formulario */}
      <div className="flex min-h-screen flex-col lg:min-h-0">
        <div className="flex items-center justify-between px-6 py-5 lg:px-8">
          <Logo className="lg:hidden" />
          <Link
            href="/"
            className="hidden items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground lg:inline-flex"
          >
            <ArrowLeft className="size-4" />
            Volver al inicio
          </Link>
          <p className="text-sm text-muted-foreground">
            {alternate.text}{" "}
            <Link href={alternate.href} className="font-semibold text-primary underline-offset-4 hover:underline">
              {alternate.linkText}
            </Link>
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-8">
          <div className="animate-slide-up w-full max-w-sm">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="mt-2 text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footnote && <div className="mt-6 text-center text-xs text-muted-foreground">{footnote}</div>}
          </div>
        </div>

        <p className="px-6 py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} CitaGest ·{" "}
          <Link href="/privacy" className="underline-offset-4 hover:underline">Privacidad</Link>
          {" · "}
          <Link href="/terms" className="underline-offset-4 hover:underline">Términos</Link>
        </p>
      </div>
    </div>
  )
}

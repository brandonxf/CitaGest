import { notFound } from "next/navigation"
import { getProfessionalBySlug, getActiveServices, getAvailability } from "@/lib/db"
import { PublicProfileClient } from "@/components/pro/public-profile-client"
import Link from "next/link"
import { CalendarCheck } from "lucide-react"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const professional = await getProfessionalBySlug(slug)
  if (!professional) return { title: "Profesional no encontrado" }
  return {
    title: `${professional.name} | CitaGest`,
    description: professional.description || `Reserva una cita con ${professional.name}`,
  }
}

export default async function ProfessionalPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const professional = await getProfessionalBySlug(slug)
  if (!professional) notFound()

  const [services, availability] = await Promise.all([
    getActiveServices(professional.id),
    getAvailability(professional.id),
  ])

  // Al navegador solo se envían los datos públicos
  const { id, name, profession, description, avatar_url, logo_url, banner_url, phone } = professional
  const publicProfessional = { id, name, slug, profession, description, avatar_url, logo_url, banner_url, phone }

  return (
    <div className="min-h-screen bg-[oklch(0.94_0.012_255)] dark:bg-background sm:p-5">
      <div className="enter-stagger mx-auto flex min-h-screen max-w-6xl flex-col gap-3 bg-card p-3 sm:min-h-[calc(100vh-2.5rem)] sm:gap-4 sm:rounded-[2rem] sm:p-4 sm:shadow-sm">
        {/* Header — solo logo, sin botones de sesión */}
        <header className="flex items-center justify-between rounded-3xl bg-muted/60 px-5 py-3.5">
          {logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo_url} alt={`Logo de ${name}`} className="h-10 max-w-[180px] object-contain" />
          ) : (
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <CalendarCheck className="h-5 w-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight text-foreground">CitaGest</span>
            </Link>
          )}
          <Link
            href="/"
            className="rounded-full border border-primary px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/5"
          >
            ¿Eres profesional?
          </Link>
        </header>

        <main className="flex-1 rounded-3xl bg-muted/60 p-3 sm:p-5">
          <PublicProfileClient
            professional={publicProfessional}
            services={services}
            availability={availability}
          />
        </main>

        <footer className="px-2 pb-1 text-center">
          <p className="text-xs text-muted-foreground">
            Agenda gestionada con{" "}
            <Link href="/" className="font-medium text-primary transition-colors hover:underline">
              CitaGest
            </Link>
          </p>
        </footer>
      </div>
    </div>
  )
}

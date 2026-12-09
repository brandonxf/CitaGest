import { notFound } from "next/navigation"
import { ServiceForm } from "@/components/dashboard/service-form"
import { getCurrentProfessional } from "@/lib/auth"
import { getServices } from "@/lib/db"

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const professional = await getCurrentProfessional()
  if (!professional) return null

  // Se busca entre los servicios propios para no exponer los de otro profesional
  const { id } = await params
  const service = (await getServices(professional.id)).find((s) => s.id === id)
  if (!service) notFound()

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Editar servicio</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{service.name}</p>
      </div>
      <ServiceForm service={service} />
    </div>
  )
}

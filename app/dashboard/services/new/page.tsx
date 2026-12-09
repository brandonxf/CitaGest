import { ServiceForm } from "@/components/dashboard/service-form"

export default function NewServicePage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Nuevo servicio</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Configura un nuevo servicio para ofrecer a tus clientes
        </p>
      </div>
      <ServiceForm />
    </div>
  )
}

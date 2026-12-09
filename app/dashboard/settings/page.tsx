import { getCurrentProfessional } from "@/lib/auth"
import { ProfileSettings } from "@/components/dashboard/profile-settings"

export default async function SettingsPage() {
  const professional = await getCurrentProfessional()
  if (!professional) return null

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Configuración</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Personaliza tu perfil y página de reservas</p>
      </div>
      <ProfileSettings professional={professional} />
    </div>
  )
}

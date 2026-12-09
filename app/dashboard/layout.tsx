import { redirect } from "next/navigation"
import { getCurrentProfessional } from "@/lib/auth"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { DashboardTopbar } from "@/components/dashboard/topbar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const professional = await getCurrentProfessional()

  if (!professional) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-[oklch(0.94_0.012_255)] dark:bg-background lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:p-5">
      <div className="flex min-h-screen flex-col bg-card lg:h-full lg:min-h-0 lg:flex-row lg:gap-4 lg:rounded-[2rem] lg:p-4 lg:shadow-sm">
        <DashboardSidebar professional={professional} />
        <div className="flex min-w-0 flex-1 flex-col gap-4 lg:min-h-0">
          <DashboardTopbar
            name={professional.name}
            email={professional.email}
            avatarUrl={professional.avatar_url}
          />
          <main className="flex-1 rounded-3xl bg-muted/60 p-4 sm:p-6 lg:min-h-0 lg:overflow-y-auto">{children}</main>
        </div>
      </div>
    </div>
  )
}

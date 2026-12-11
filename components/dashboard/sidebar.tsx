"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Calendar,
  CalendarDays,
  Clock,
  Users,
  Settings,
  ExternalLink,
  LogOut,
  Briefcase,
  Menu,
  CalendarCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { logoutAction } from "@/app/actions/auth"

interface Professional {
  id: string
  name: string
  email: string
  slug: string
  profession: string | null
}

interface DashboardSidebarProps {
  professional: Professional
}

const menu = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Reservas", href: "/dashboard/bookings", icon: Calendar },
  { name: "Calendario", href: "/dashboard/calendar", icon: CalendarDays },
  { name: "Servicios", href: "/dashboard/services", icon: Briefcase },
  { name: "Disponibilidad", href: "/dashboard/availability", icon: Clock },
  { name: "Clientes", href: "/dashboard/clients", icon: Users },
]

function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <CalendarCheck className="h-5 w-5" />
      </span>
      <span className="text-xl font-semibold tracking-tight text-foreground">CitaGest</span>
    </Link>
  )
}

function SidebarContent({ professional }: DashboardSidebarProps) {
  const pathname = usePathname()

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href))

  const itemClass = (active: boolean) =>
    cn(
      "relative flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
      active
        ? "text-primary"
        : "text-muted-foreground hover:text-foreground"
    )

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-6 pt-7">
        <Logo />
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto">
        <p className="px-6 pb-2 text-xs font-medium tracking-wide text-muted-foreground">MENÚ</p>
        <div className="space-y-1">
          {menu.map((item) => {
            const active = isActive(item.href)
            return (
              <Link key={item.name} href={item.href} className={cn(itemClass(active), "mx-0 pl-6")}>
                {active && (
                  <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                )}
                <item.icon className="h-[18px] w-[18px]" />
                {item.name}
              </Link>
            )
          })}
        </div>

        <p className="px-6 pb-2 pt-8 text-xs font-medium tracking-wide text-muted-foreground">GENERAL</p>
        <div className="space-y-1">
          <Link
            href="/dashboard/settings"
            className={cn(itemClass(isActive("/dashboard/settings")), "pl-6")}
          >
            {isActive("/dashboard/settings") && (
              <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
            )}
            <Settings className="h-[18px] w-[18px]" />
            Configuración
          </Link>
          <Link
            href={`/${professional.slug}`}
            target="_blank"
            className={cn(itemClass(false), "pl-6")}
          >
            <ExternalLink className="h-[18px] w-[18px]" />
            Ver mi página
          </Link>
          <button
            type="button"
            onClick={() => logoutAction()}
            className={cn(itemClass(false), "w-full pl-6 text-left")}
          >
            <LogOut className="h-[18px] w-[18px]" />
            Cerrar sesión
          </button>
        </div>
      </nav>

      {/* Promo card */}
      <div className="p-3">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[oklch(0.36_0.16_264)] to-[oklch(0.2_0.1_264)] p-4 text-white">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border-[18px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-10 right-4 h-28 w-28 rounded-full border-[14px] border-white/5" />
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
            <CalendarCheck className="h-3.5 w-3.5" />
          </span>
          <p className="relative mt-3 text-base font-semibold leading-tight">
            Comparte tu página de reservas
          </p>
          <p className="relative mt-1 text-xs text-white/70">Tus clientes agendan en segundos</p>
          <Link
            href={`/${professional.slug}`}
            target="_blank"
            className="relative mt-4 flex h-10 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Abrir mi página
          </Link>
        </div>
      </div>
    </div>
  )
}

export function DashboardSidebar({ professional }: DashboardSidebarProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Mobile header */}
      <div className="fixed left-0 right-0 top-0 z-40 border-b border-border bg-background lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Logo />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">Menú</SheetTitle>
              <SidebarContent professional={professional} />
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className="h-14 lg:hidden" />

      {/* Desktop sidebar */}
      <aside className="hidden h-full min-h-0 w-64 shrink-0 rounded-3xl bg-muted/60 lg:block">
        <SidebarContent professional={professional} />
      </aside>
    </>
  )
}

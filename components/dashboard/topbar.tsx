import { Bell, Mail, Search } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface TopbarProps {
  name: string
  email: string
  avatarUrl: string | null
}

export function DashboardTopbar({ name, email, avatarUrl }: TopbarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="hidden items-center justify-between gap-4 rounded-3xl bg-muted/60 px-5 py-3.5 lg:flex">
      <div className="flex h-11 w-full max-w-sm items-center gap-3 rounded-full bg-card px-4 text-muted-foreground shadow-sm">
        <Search className="h-4 w-4" />
        <input
          type="search"
          placeholder="Buscar..."
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Mensajes"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-foreground shadow-sm transition-colors hover:bg-card/70"
        >
          <Mail className="h-[18px] w-[18px]" />
        </button>
        <button
          type="button"
          aria-label="Notificaciones"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-foreground shadow-sm transition-colors hover:bg-card/70"
        >
          <Bell className="h-[18px] w-[18px]" />
        </button>
        <div className="ml-2 flex items-center gap-3">
          <Avatar className="h-11 w-11">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
            <AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground">{name}</p>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

import Link from "next/link"
import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", className)}>
      <rect x="2" y="2" width="9" height="9" rx="3.5" className="fill-primary" />
      <rect x="13" y="2" width="9" height="9" rx="3.5" className="fill-primary/40" />
      <rect x="2" y="13" width="9" height="9" rx="3.5" className="fill-primary/40" />
      <rect x="13" y="13" width="9" height="9" rx="3.5" className="fill-primary" />
    </svg>
  )
}

export function Logo({
  href = "/",
  className,
  textClassName,
}: {
  href?: string
  className?: string
  textClassName?: string
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className={cn("font-display text-lg font-bold tracking-tight text-foreground", textClassName)}>
        CitaGest
      </span>
    </Link>
  )
}

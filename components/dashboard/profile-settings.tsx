"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Check, Copy, ExternalLink, ImageIcon, Link2, Phone, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateProfile } from "@/app/actions/profile"
import { ImageUpload } from "@/components/dashboard/image-upload"
import { cn } from "@/lib/utils"

interface Professional {
  id: string
  name: string
  email: string
  slug: string
  profession: string | null
  description: string | null
  phone: string | null
  avatar_url: string | null
  logo_url: string | null
  banner_url: string | null
}

const FIELD = "rounded-2xl border-transparent bg-muted/60 px-4"

function Section({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: React.ElementType
  title: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-3xl bg-card p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
      </div>
      {children}
    </section>
  )
}

export function ProfileSettings({ professional }: { professional: Professional }) {
  const initial = {
    name: professional.name,
    profession: professional.profession || "",
    phone: professional.phone || "",
    description: professional.description || "",
    slug: professional.slug,
  }
  const [form, setForm] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [origin, setOrigin] = useState("")

  useEffect(() => setOrigin(window.location.origin), [])

  const hasChanges = JSON.stringify(form) !== JSON.stringify(saved)
  // El enlace público usa lo guardado, no lo que se está escribiendo
  const publicUrl = `${origin}/${saved.slug}`
  const initials = form.name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase()

  const bind = (key: keyof typeof initial) => ({
    id: key,
    name: key,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }))
      setStatus(null)
    },
  })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setStatus(null)
    try {
      await updateProfile(new FormData(e.currentTarget))
      setSaved(form)
      setStatus({ ok: true, text: "Perfil actualizado correctamente" })
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : "Error al actualizar el perfil" })
    } finally {
      setLoading(false)
    }
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setStatus({ ok: false, text: "No se pudo copiar el enlace" })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-4 xl:grid-cols-3">
      {/* Vista previa y enlace */}
      <aside className="space-y-4 xl:order-2">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.5_0.19_264)] to-[oklch(0.28_0.13_264)] p-6 text-center text-white">
          {professional.banner_url ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={professional.banner_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
              {/* Oscurece la imagen para que el texto se lea */}
              <div aria-hidden className="absolute inset-0 bg-black/50" />
            </>
          ) : (
            <div aria-hidden className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full border-[22px] border-white/10" />
          )}
          <span className="relative mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-white/15 text-3xl font-semibold ring-4 ring-white/20">
            {professional.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={professional.avatar_url} alt="" className="h-full w-full object-cover" />
            ) : (
              initials
            )}
          </span>
          <p className="relative mt-4 break-words text-xl font-semibold">{form.name || "Tu nombre"}</p>
          <p className="relative text-sm text-white/80">{form.profession || "Tu profesión"}</p>
          <p className="relative mt-1 break-all text-xs text-white/60">{professional.email}</p>
        </div>

        <div className="rounded-3xl bg-card p-5">
          <p className="text-sm font-semibold">Tu página pública</p>
          <p className="mt-2 break-all rounded-2xl bg-muted/60 px-4 py-3 text-xs text-muted-foreground">{publicUrl}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" onClick={copyUrl} className="h-11 gap-2 rounded-full">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copiado" : "Copiar"}
            </Button>
            <Link
              href={`/${saved.slug}`}
              target="_blank"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ExternalLink className="h-4 w-4" />
              Abrir
            </Link>
          </div>
        </div>
      </aside>

      {/* Formulario */}
      <div className="space-y-4 xl:col-span-2">
        <Section icon={ImageIcon} title="Foto, logo y banner" hint="Se guardan apenas los subes">
          <div className="grid gap-5 sm:grid-cols-2">
            <ImageUpload kind="avatar" title="Foto de perfil" hint="Se recorta en cuadrado" current={professional.avatar_url} />
            <ImageUpload kind="logo" title="Logo" hint="Aparece arriba en tu página" current={professional.logo_url} />
            <div className="sm:col-span-2">
              <ImageUpload kind="banner" title="Banner" hint="El fondo detrás de tu foto. Mejor una imagen horizontal" current={professional.banner_url} />
            </div>
          </div>
        </Section>

        <Section icon={UserRound} title="Datos personales" hint="Así te identifican tus clientes">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre completo</Label>
              <Input {...bind("name")} required className={cn("h-12", FIELD)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profession">Profesión</Label>
              <Input {...bind("profession")} placeholder="Ej: Psicóloga clínica" className={cn("h-12", FIELD)} />
            </div>
          </div>
        </Section>

        <Section icon={Phone} title="Contacto y presentación" hint="Aparece en tu página de reservas">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono (opcional)</Label>
              <Input {...bind("phone")} type="tel" placeholder="+57 300 000 0000" className={cn("h-12", FIELD)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                {...bind("description")}
                rows={4}
                placeholder="Cuéntale a tus clientes sobre ti y tu práctica..."
                className={cn("py-3", FIELD)}
              />
            </div>
          </div>
        </Section>

        <Section icon={Link2} title="Tu enlace" hint="La dirección que compartes para recibir reservas">
          <Label htmlFor="slug" className="sr-only">URL personalizada</Label>
          <div className="flex h-12 items-center rounded-2xl bg-muted/60 pl-4 focus-within:ring-2 focus-within:ring-ring">
            <span className="max-w-[50%] truncate text-sm text-muted-foreground">{origin.replace(/^https?:\/\//, "")}/</span>
            <Input
              {...bind("slug")}
              pattern="[a-z0-9\-]+"
              title="Solo letras minúsculas, números y guiones"
              required
              className="h-full border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Solo letras minúsculas, números y guiones. Si la cambias, el enlace anterior deja de funcionar.
          </p>
        </Section>

        <div className="flex flex-col items-center justify-between gap-3 rounded-3xl bg-card p-4 sm:flex-row">
          <p
            role="status"
            className={cn(
              "text-sm",
              status ? (status.ok ? "text-emerald-600" : "text-destructive") : "text-muted-foreground"
            )}
          >
            {status?.text ?? (hasChanges ? "Tienes cambios sin guardar" : "Todo está guardado")}
          </p>
          <Button
            type="submit"
            disabled={loading || !hasChanges}
            className="h-12 w-full rounded-full bg-primary px-8 text-primary-foreground hover:bg-primary/90 sm:w-auto"
          >
            {loading ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </form>
  )
}

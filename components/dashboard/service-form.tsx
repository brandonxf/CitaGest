"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { cn, formatCOP } from "@/lib/utils"
import { createService, updateService, deleteService } from "@/app/actions/services"
import type { Service } from "@/lib/db"

interface ServiceFormProps {
  service?: Service
}

const durations = [15, 30, 45, 60, 90, 120]

export function ServiceForm({ service }: ServiceFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [name, setName] = useState(service?.name || "")
  const [description, setDescription] = useState(service?.description || "")
  const [duration, setDuration] = useState(String(service?.duration_minutes || 60))
  const [isCustom, setIsCustom] = useState(!durations.includes(Number(duration)))
  const [price, setPrice] = useState(service ? String(service.price_cents / 100) : "")
  const [isActive, setIsActive] = useState(service?.is_active ?? true)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const formData = new FormData(e.currentTarget)
    
    try {
      if (service) {
        await updateService(service.id, formData)
      } else {
        await createService(formData)
      }
      router.push("/dashboard/services")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar el servicio")
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!service) return
    if (!confirm("¿Estás seguro de eliminar este servicio?")) return
    
    setLoading(true)
    try {
      await deleteService(service.id)
      router.push("/dashboard/services")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar el servicio")
    } finally {
      setLoading(false)
    }
  }

  const field = "rounded-2xl border-transparent bg-muted/60 px-4"

  const pill = (selected: boolean) =>
    cn(
      "h-11 rounded-full px-5 text-sm font-medium transition-colors",
      selected ? "bg-primary text-primary-foreground" : "bg-muted/60 hover:bg-primary/10"
    )

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-4 xl:grid-cols-3">
      <div className="space-y-6 rounded-3xl bg-card p-5 sm:p-7 xl:col-span-2">
        {error && (
          <div role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">Nombre del servicio</Label>
          <Input
            id="name"
            name="name"
            placeholder="Ej: Sesión de terapia individual"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`h-12 ${field}`}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Descripción (opcional)</Label>
          <Textarea
            id="description"
            name="description"
            placeholder="Describe brevemente el servicio..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`py-3 ${field}`}
            rows={3}
          />
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Duración</legend>
          {!isCustom && <input type="hidden" name="duration" value={duration} />}
          <div className="flex flex-wrap gap-2">
            {durations.map((d) => {
              const selected = !isCustom && duration === String(d)
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setIsCustom(false)
                    setDuration(String(d))
                  }}
                  className={pill(selected)}
                >
                  {d} min
                </button>
              )
            })}
            <button type="button" aria-pressed={isCustom} onClick={() => setIsCustom(true)} className={pill(isCustom)}>
              Personalizada
            </button>
          </div>
          {isCustom && (
            <div className="flex items-center gap-3 pt-1">
              <Input
                name="duration"
                type="number"
                min="5"
                max="480"
                step="1"
                aria-label="Duración personalizada en minutos"
                placeholder="Ej: 75"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className={`h-12 w-32 ${field}`}
                required
                autoFocus
              />
              <span className="text-sm text-muted-foreground">minutos (de 5 a 480)</span>
            </div>
          )}
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="price">Precio (COP)</Label>
          <div className="relative max-w-xs">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="80000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={`h-12 ${field} pl-8`}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-muted/60 p-4">
          <div>
            <Label htmlFor="is_active">Servicio activo</Label>
            <p className="mt-1 text-xs text-muted-foreground">Visible para tus clientes</p>
          </div>
          <Switch id="is_active" name="is_active" checked={isActive} onCheckedChange={setIsActive} />
        </div>
      </div>

      {/* Vista previa y acciones */}
      <aside className="space-y-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.3_0.14_264)] to-[oklch(0.17_0.08_264)] p-6 text-white">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-[20px] border-white/5" />
          <p className="text-xs uppercase tracking-wider text-white/60">Vista previa</p>
          <p className="mt-4 break-words text-xl font-semibold">{name || "Nombre del servicio"}</p>
          <p className="mt-1 line-clamp-3 break-words text-sm text-white/70">
            {description || "Sin descripción"}
          </p>
          <div className="mt-6 flex items-end justify-between border-t border-white/15 pt-4">
            <span className="text-sm text-white/70">{duration || 0} min</span>
            <span className="text-3xl font-medium tracking-tight">
              {formatCOP((Number(price) || 0) * 100)}
            </span>
          </div>
          {!isActive && <p className="mt-3 text-xs text-amber-300">Oculto para los clientes</p>}
        </div>

        <div className="space-y-2 rounded-3xl bg-card p-5">
          <Button type="submit" disabled={loading} className="h-12 w-full rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
            {loading ? "Guardando..." : service ? "Guardar cambios" : "Crear servicio"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={loading}
            className="h-11 w-full rounded-full"
          >
            Cancelar
          </Button>
          {service && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleDelete}
              disabled={loading}
              className="h-11 w-full rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              Eliminar servicio
            </Button>
          )}
        </div>
      </aside>
    </form>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Moon, Plus, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { saveAvailability } from "@/app/actions/availability"
import type { Availability, TimeBlock } from "@/lib/db"

// Semana de lunes a domingo; `value` sigue siendo 0 = domingo
const DAYS = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
]

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number)
  return (h || 0) * 60 + (m || 0)
}

// Lo que realmente se guarda: solo los turnos de los días activos
function toPayload(schedule: Record<number, DaySchedule>) {
  return Object.entries(schedule).flatMap(([day, config]) =>
    config.isActive
      ? config.slots.map((slot) => ({
          day_of_week: parseInt(day),
          start_time: slot.start,
          end_time: slot.end,
          is_active: true,
        }))
      : []
  )
}

const TIME_INPUT =
  "h-9 w-full rounded-full border-transparent bg-muted/70 px-2.5 text-xs font-medium text-foreground"

interface AvailabilityManagerProps {
  availability: Availability[]
  timeBlocks: TimeBlock[]
}

type DaySchedule = {
  isActive: boolean
  slots: { start: string; end: string }[]
}

export function AvailabilityManager({ availability }: AvailabilityManagerProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  // Initialize schedule from availability data
  const initialSchedule: Record<number, DaySchedule> = {}
  DAYS.forEach((day) => {
    const daySlots = availability.filter((a) => a.day_of_week === day.value)
    initialSchedule[day.value] = {
      isActive: daySlots.length > 0 && daySlots.some((s) => s.is_active),
      slots:
        daySlots.length > 0
          ? daySlots.map((s) => ({ start: s.start_time.slice(0, 5), end: s.end_time.slice(0, 5) }))
          : [{ start: "09:00", end: "17:00" }],
    }
  })

  const [schedule, setSchedule] = useState(initialSchedule)
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(toPayload(initialSchedule)))
  const hasChanges = JSON.stringify(toPayload(schedule)) !== savedSnapshot

  function toggleDay(day: number) {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        isActive: !prev[day].isActive,
      },
    }))
  }

  function updateSlot(day: number, index: number, field: "start" | "end", value: string) {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: prev[day].slots.map((slot, i) =>
          i === index ? { ...slot, [field]: value } : slot
        ),
      },
    }))
  }

  function addSlot(day: number) {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: [...prev[day].slots, { start: "14:00", end: "18:00" }],
      },
    }))
  }

  function removeSlot(day: number, index: number) {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: prev[day].slots.filter((_, i) => i !== index),
      },
    }))
  }

  async function handleSave() {
    setLoading(true)
    setMessage("")
    
    try {
      const data = toPayload(schedule)
      
      await saveAvailability(data)
      setSavedSnapshot(JSON.stringify(data))
      setMessage("Disponibilidad guardada correctamente")
    } catch {
      setMessage("Error al guardar la disponibilidad")
    } finally {
      setLoading(false)
    }
  }

  const activeDays = DAYS.filter((d) => schedule[d.value].isActive)
  const weeklyMinutes = activeDays.reduce(
    (total, d) =>
      total +
      schedule[d.value].slots.reduce(
        (sum, slot) => sum + Math.max(0, toMinutes(slot.end) - toMinutes(slot.start)),
        0
      ),
    0
  )
  const weeklyHours = (weeklyMinutes / 60).toLocaleString("es-CO", { maximumFractionDigits: 1 })

  return (
    <div className="space-y-4">
      {message && (message.includes("Error") || !hasChanges) && (
        <div
          role="status"
          className={cn(
            "rounded-2xl px-4 py-3 text-sm",
            message.includes("Error") ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
          )}
        >
          {message}
        </div>
      )}

      {/* Resumen */}
      <div className="relative flex flex-col gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-[oklch(0.5_0.19_264)] to-[oklch(0.3_0.14_264)] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[22px] border-white/10" />
        <div className="relative flex gap-8">
          <div>
            <p className="text-xs text-white/70">Días activos</p>
            <p className="text-3xl font-medium tracking-tight">{activeDays.length} / 7</p>
          </div>
          <div>
            <p className="text-xs text-white/70">Horas por semana</p>
            <p className="text-3xl font-medium tracking-tight">{weeklyHours} h</p>
          </div>
        </div>
        <Button
          onClick={handleSave}
          disabled={loading || !hasChanges}
          className="relative h-11 rounded-full bg-white px-6 text-primary hover:bg-white/90"
        >
          {loading ? "Guardando..." : "Guardar disponibilidad"}
        </Button>
      </div>

      {/* Semana en horizontal */}
      <div className="grid grid-flow-col auto-cols-[minmax(150px,1fr)] gap-3 overflow-x-auto pb-2">
        {DAYS.map((day) => {
          const { isActive, slots } = schedule[day.value]
          return (
            <section
              key={day.value}
              className={cn(
                "flex min-h-80 flex-col rounded-3xl border p-3 transition-colors",
                isActive ? "border-primary/20 bg-card shadow-sm" : "border-dashed border-border bg-muted/40"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className={cn("text-sm font-semibold", !isActive && "text-muted-foreground")}>
                  {day.label}
                </h2>
                <Switch
                  checked={isActive}
                  onCheckedChange={() => toggleDay(day.value)}
                  aria-label={`Atender el ${day.label.toLowerCase()}`}
                />
              </div>

              {/* Franja de 24 horas */}
              <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-muted">
                {isActive &&
                  slots.map((slot, index) => (
                    <span
                      key={index}
                      className="absolute inset-y-0 rounded-full bg-primary"
                      style={{
                        left: `${(toMinutes(slot.start) / 1440) * 100}%`,
                        width: `${(Math.max(0, toMinutes(slot.end) - toMinutes(slot.start)) / 1440) * 100}%`,
                      }}
                    />
                  ))}
              </div>

              {isActive ? (
                <>
                  <div className="mb-3 mt-3 space-y-2">
                    {slots.map((slot, index) => (
                      <div key={index} className="space-y-1.5 rounded-2xl border border-border p-2">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[11px] font-medium text-muted-foreground">
                            Turno {index + 1}
                          </span>
                          {slots.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeSlot(day.value, index)}
                              aria-label={`Eliminar turno ${index + 1} del ${day.label.toLowerCase()}`}
                              className="text-muted-foreground transition-colors hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <Input
                          type="time"
                          aria-label="Desde"
                          value={slot.start}
                          onChange={(e) => updateSlot(day.value, index, "start", e.target.value)}
                          className={TIME_INPUT}
                        />
                        <Input
                          type="time"
                          aria-label="Hasta"
                          value={slot.end}
                          onChange={(e) => updateSlot(day.value, index, "end", e.target.value)}
                          className={TIME_INPUT}
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => addSlot(day.value)}
                    className="mt-auto flex h-9 items-center justify-center gap-1 rounded-full border border-primary text-xs font-medium text-primary transition-colors hover:bg-primary/5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Añadir
                  </button>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
                  <Moon className="h-6 w-6 opacity-50" />
                  <span className="text-xs">No atiendes</span>
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

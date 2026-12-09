"use client"

import { useState } from "react"
import { Check, CheckCheck, X } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { updateBookingStatus } from "@/app/actions/bookings"

interface BookingActionsProps {
  bookingId: string
  clientName: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
}

export function BookingActions({ bookingId, clientName, status }: BookingActionsProps) {
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  if (status === "completed" || status === "cancelled") return null

  async function change(next: "confirmed" | "cancelled" | "completed") {
    setLoading(true)
    setFailed(false)
    try {
      await updateBookingStatus(bookingId, next)
    } catch (error) {
      console.error("Error updating booking:", error)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  const primary =
    status === "pending"
      ? { next: "confirmed" as const, label: "Confirmar", icon: Check }
      : { next: "completed" as const, label: "Completar", icon: CheckCheck }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {failed && <span className="text-xs text-destructive">No se pudo guardar</span>}
      <button
        type="button"
        disabled={loading}
        onClick={() => change(primary.next)}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
      >
        <primary.icon className="h-4 w-4" />
        {primary.label}
      </button>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button
            type="button"
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-60"
          >
            <X className="h-4 w-4" />
            Cancelar
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cancelar esta cita?</AlertDialogTitle>
            <AlertDialogDescription>
              La cita de {clientName} quedará como cancelada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <AlertDialogAction className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => change("cancelled")}>Sí, cancelar cita</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

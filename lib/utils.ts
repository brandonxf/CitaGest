import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Formatea un valor en centavos como pesos colombianos, p. ej. 5000000 -> "$50.000". */
export function formatCOP(cents: number) {
  return `$${(cents / 100).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`
}

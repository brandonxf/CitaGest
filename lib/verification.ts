import { createHmac, randomInt } from 'crypto'

export const CODE_TTL_MINUTES = 10
export const MAX_ATTEMPTS = 5

export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0')
}

// El código nunca se guarda en texto plano
export function hashCode(email: string, code: string): string {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('Falta la variable de entorno JWT_SECRET')
  return createHmac('sha256', secret).update(`${email}:${code}`).digest('hex')
}

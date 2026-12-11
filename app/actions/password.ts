'use server'

import { redirect } from 'next/navigation'
import { sql } from '@/lib/db'
import { createToken, hashPassword, setAuthCookie } from '@/lib/auth'
import { CODE_TTL_MINUTES, MAX_ATTEMPTS, generateCode, hashCode } from '@/lib/verification'
import { sendPasswordResetCode } from '@/lib/email'

export type ResetState = {
  error?: string
  sentTo?: string
}

export async function requestResetAction(
  _prevState: ResetState,
  formData: FormData
): Promise<ResetState> {
  const email = String(formData.get('email') ?? '').trim()
  if (!email) return { error: 'Escribe tu correo' }

  try {
    const [professional] = await sql`
      SELECT name FROM professionals WHERE email = ${email}
    `

    // La respuesta es la misma exista o no la cuenta, para no revelar quién está registrado
    if (professional) {
      const code = generateCode()
      const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60_000).toISOString()

      const saved = await sql`
        INSERT INTO password_resets (email, code_hash, expires_at)
        VALUES (${email}, ${hashCode(`reset:${email}`, code)}, ${expiresAt})
        ON CONFLICT (email) DO UPDATE SET
          code_hash = EXCLUDED.code_hash,
          expires_at = EXCLUDED.expires_at,
          attempts = 0,
          sent_at = NOW()
        WHERE password_resets.sent_at < NOW() - INTERVAL '1 minute'
        RETURNING email
      `

      if (saved.length > 0) {
        try {
          await sendPasswordResetCode(email, professional.name, code)
        } catch (error) {
          await sql`DELETE FROM password_resets WHERE email = ${email}`
          throw error
        }
      }
    }
  } catch (error) {
    console.error('Password reset request error:', error)
    return { error: 'No pudimos enviar el código. Intenta de nuevo.' }
  }

  return { sentTo: email }
}

export async function resetPasswordAction(
  _prevState: ResetState,
  formData: FormData
): Promise<ResetState> {
  const email = String(formData.get('email') ?? '')
  const code = String(formData.get('code') ?? '')
  const password = String(formData.get('password') ?? '')

  if (!/^\d{6}$/.test(code)) return { error: 'Escribe los 6 dígitos del código' }
  if (password.length < 8) return { error: 'La contraseña debe tener al menos 8 caracteres' }

  try {
    // Cada intento se cuenta antes de comparar, para impedir adivinar el código
    const [pending] = await sql`
      UPDATE password_resets SET attempts = attempts + 1
      WHERE email = ${email} AND attempts < ${MAX_ATTEMPTS} AND expires_at > NOW()
      RETURNING code_hash
    `

    if (!pending || pending.code_hash !== hashCode(`reset:${email}`, code)) {
      return { error: 'Código incorrecto o vencido' }
    }

    const [professional] = await sql`
      UPDATE professionals
      SET password_hash = ${await hashPassword(password)}, updated_at = NOW()
      WHERE email = ${email}
      RETURNING id, email
    `
    await sql`DELETE FROM password_resets WHERE email = ${email}`

    await setAuthCookie(createToken({ professionalId: professional.id, email: professional.email }))
  } catch (error) {
    console.error('Password reset error:', error)
    return { error: 'No pudimos cambiar la contraseña. Intenta de nuevo.' }
  }

  redirect('/dashboard')
}

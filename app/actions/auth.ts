'use server'

import { redirect } from 'next/navigation'
import { sql } from '@/lib/db'
import { 
  hashPassword, 
  verifyPassword, 
  createToken, 
  setAuthCookie, 
  removeAuthCookie,
  generateSlug 
} from '@/lib/auth'
import { CODE_TTL_MINUTES, MAX_ATTEMPTS, generateCode, hashCode } from '@/lib/verification'
import { sendVerificationCode } from '@/lib/email'

export type AuthState = {
  error?: string
  success?: boolean
  sentTo?: string
}

export async function registerAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const profession = formData.get('profession') as string

  if (!name || !email || !password) {
    return { error: 'Todos los campos son requeridos' }
  }

  if (password.length < 8) {
    return { error: 'La contraseña debe tener al menos 8 caracteres' }
  }

  try {
    // Check if email already exists
    const existing = await sql`
      SELECT id FROM professionals WHERE email = ${email}
    `
    
    if (existing.length > 0) {
      return { error: 'Este correo ya está registrado' }
    }

    const passwordHash = await hashPassword(password)
    const code = generateCode()
    const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60_000).toISOString()

    // Solo se permite un envío por minuto a cada correo
    const saved = await sql`
      INSERT INTO email_verifications (email, name, password_hash, profession, code_hash, expires_at)
      VALUES (${email}, ${name}, ${passwordHash}, ${profession || null}, ${hashCode(email, code)}, ${expiresAt})
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        password_hash = EXCLUDED.password_hash,
        profession = EXCLUDED.profession,
        code_hash = EXCLUDED.code_hash,
        expires_at = EXCLUDED.expires_at,
        attempts = 0,
        sent_at = NOW()
      WHERE email_verifications.sent_at < NOW() - INTERVAL '1 minute'
      RETURNING email
    `

    if (saved.length === 0) {
      return { error: 'Ya te enviamos un código. Espera un minuto para pedir otro.' }
    }

    try {
      await sendVerificationCode(email, name, code)
    } catch (error) {
      // Si el correo no salió, se puede reintentar de inmediato
      await sql`DELETE FROM email_verifications WHERE email = ${email}`
      throw error
    }
  } catch (error) {
    console.error('Registration error:', error)
    return { error: 'No pudimos enviar el código. Intenta de nuevo.' }
  }

  return { sentTo: email }
}

export async function verifyCodeAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get('email') ?? '')
  const code = String(formData.get('code') ?? '').replace(/\D/g, '')

  if (code.length !== 6) {
    return { error: 'Escribe los 6 dígitos del código' }
  }

  try {
    // Cada intento se cuenta antes de comparar, para impedir adivinar el código
    const [pending] = await sql`
      UPDATE email_verifications SET attempts = attempts + 1
      WHERE email = ${email} AND attempts < ${MAX_ATTEMPTS} AND expires_at > NOW()
      RETURNING *
    `

    if (!pending) {
      return { error: 'El código venció o superaste los intentos. Pide uno nuevo.' }
    }

    if (pending.code_hash !== hashCode(email, code)) {
      return { error: 'Código incorrecto' }
    }

    const result = await sql`
      INSERT INTO professionals (email, password_hash, name, slug, profession)
      VALUES (${email}, ${pending.password_hash}, ${pending.name}, ${generateSlug(pending.name)}, ${pending.profession})
      RETURNING id, email
    `
    await sql`DELETE FROM email_verifications WHERE email = ${email}`

    const professional = result[0]
    const token = createToken({ 
      professionalId: professional.id, 
      email: professional.email 
    })
    
    await setAuthCookie(token)
  } catch (error) {
    console.error('Verification error:', error)
    return { error: 'Error al crear la cuenta. Intenta de nuevo.' }
  }

  redirect('/dashboard')
}

export async function loginAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Correo y contraseña son requeridos' }
  }

  try {
    const result = await sql`
      SELECT id, email, password_hash FROM professionals WHERE email = ${email}
    `
    
    const professional = result[0]
    
    if (!professional) {
      return { error: 'Credenciales inválidas' }
    }

    const isValid = await verifyPassword(password, professional.password_hash)
    
    if (!isValid) {
      return { error: 'Credenciales inválidas' }
    }

    const token = createToken({ 
      professionalId: professional.id, 
      email: professional.email 
    })
    
    await setAuthCookie(token)
  } catch (error) {
    console.error('Login error:', error)
    return { error: 'Error al iniciar sesión. Intenta de nuevo.' }
  }

  redirect('/dashboard')
}

export async function logoutAction() {
  await removeAuthCookie()
  redirect('/')
}

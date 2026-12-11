'use client'

import { useActionState } from 'react'
import { registerAction, type AuthState } from '@/app/actions/auth'
import { CodeForm } from '@/components/auth/code-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(registerAction, {})
  const [showPassword, setShowPassword] = useState(false)

  if (state.sentTo) {
    return <CodeForm email={state.sentTo} />
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <div role="alert" className="animate-slide-down flex items-start gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name" className="text-sm font-medium">Nombre completo</Label>
        <Input
          id="name" name="name" type="text"
          placeholder="Dr. Juan Pérez"
          required autoComplete="name" disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium">Correo electrónico</Label>
        <Input
          id="email" name="email" type="email"
          placeholder="tu@correo.com"
          required autoComplete="email" disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profession" className="text-sm font-medium">Profesión</Label>
        <Input
          id="profession" name="profession" type="text"
          placeholder="Psicólogo, Coach, Dentista..."
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-medium">Contraseña</Label>
        <div className="relative">
          <Input
            id="password" name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Mínimo 8 caracteres"
            required minLength={8} autoComplete="new-password" disabled={isPending}
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? (
          <><Loader2 className="animate-spin" />Creando cuenta...</>
        ) : (
          <>Crear cuenta gratis<ArrowRight /></>
        )}
      </Button>
    </form>
  )
}

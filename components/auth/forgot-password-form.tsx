'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { requestResetAction, resetPasswordAction, type ResetState } from '@/app/actions/password'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { OtpInput, type OtpInputHandle } from '@/components/ui/otp-input'
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react'

function ErrorBox({ message }: { message: string }) {
  return (
    <div role="alert" className="animate-slide-down flex items-start gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-sm text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </div>
  )
}

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState<ResetState, FormData>(requestResetAction, {})

  if (state.sentTo) return <NewPasswordForm email={state.sentTo} />

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <ErrorBox message={state.error} />}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium">Correo electrónico</Label>
        <Input
          id="email" name="email" type="email"
          placeholder="tu@correo.com"
          required autoComplete="email" disabled={isPending}
        />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? (
          <><Loader2 className="animate-spin" />Enviando...</>
        ) : (
          <>Enviar código<ArrowRight /></>
        )}
      </Button>
    </form>
  )
}

function NewPasswordForm({ email }: { email: string }) {
  const [state, formAction, isPending] = useActionState<ResetState, FormData>(resetPasswordAction, {})
  const field = useRef<OtpInputHandle>(null)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [wrong, setWrong] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (!state.error) return
    field.current?.clear()
    setWrong(true)
  }, [state])

  return (
    <form action={formAction} className="animate-slide-down space-y-5">
      {state.error && <ErrorBox message={state.error} />}

      <p className="text-sm text-muted-foreground">
        Si <strong className="text-foreground">{email}</strong> tiene una cuenta, le enviamos un código de 6
        dígitos. Revisa también la carpeta de spam.
      </p>

      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="code" value={code} />
      <div className="flex justify-center">
        <OtpInput
          ref={field}
          status={wrong ? 'error' : 'idle'}
          onChange={(value) => {
            setCode(value)
            if (value) setWrong(false)
          }}
          disabled={isPending}
          autoFocus
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-medium">Contraseña nueva</Label>
        <div className="relative">
          <Input
            id="password" name="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            required minLength={8} autoComplete="new-password" readOnly={isPending}
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending || code.length < 6}>
        {isPending ? (
          <><Loader2 className="animate-spin" />Guardando...</>
        ) : (
          <>Cambiar contraseña<ArrowRight /></>
        )}
      </Button>

      <button
        type="button"
        onClick={() => window.location.reload()}
        className="w-full text-sm text-primary underline-offset-4 hover:underline"
      >
        Usar otro correo o pedir otro código
      </button>
    </form>
  )
}

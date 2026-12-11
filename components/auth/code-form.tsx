'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { verifyCodeAction, type AuthState } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { OtpInput, type OtpInputHandle } from '@/components/ui/otp-input'
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react'

export function CodeForm({ email }: { email: string }) {
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(verifyCodeAction, {})
  const field = useRef<OtpInputHandle>(null)
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(false)

  // Si el código falla, las casillas tiemblan en rojo y quedan vacías para reintentar
  useEffect(() => {
    if (!state.error) return
    field.current?.clear()
    setWrong(true)
  }, [state])

  return (
    <form action={formAction} className="animate-slide-down space-y-5">
      {state.error && (
        <div role="alert" className="animate-slide-down flex items-start gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        Enviamos un código de 6 dígitos a <strong className="text-foreground">{email}</strong>. Si no lo
        ves, revisa la carpeta de spam.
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

      <Button type="submit" size="lg" className="w-full" disabled={isPending || code.length < 6}>
        {isPending ? (
          <><Loader2 className="animate-spin" />Verificando...</>
        ) : (
          <>Crear mi cuenta<ArrowRight /></>
        )}
      </Button>

      <button
        type="button"
        onClick={() => window.location.reload()}
        className="w-full text-sm text-primary underline-offset-4 hover:underline"
      >
        Cambiar el correo o pedir otro código
      </button>
    </form>
  )
}

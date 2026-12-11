'use client'

import { useActionState } from 'react'
import { verifyCodeAction, type AuthState } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react'

export function CodeForm({ email }: { email: string }) {
  const [state, formAction, isPending] = useActionState<AuthState, FormData>(verifyCodeAction, {})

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
      <div className="space-y-2">
        <Label htmlFor="code" className="text-sm font-medium">Código</Label>
        <Input
          id="code" name="code" type="text"
          inputMode="numeric" autoComplete="one-time-code" maxLength={6}
          placeholder="000000"
          required autoFocus disabled={isPending}
          className="text-center text-2xl tracking-[0.5em]"
        />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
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

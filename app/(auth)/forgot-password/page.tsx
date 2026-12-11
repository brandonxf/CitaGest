import { AuthShell } from '@/components/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata = {
  title: 'Recuperar contraseña | CitaGest',
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title={<>Recupera tu <span className="text-primary">acceso.</span></>}
      subtitle="Te enviaremos un código a tu correo."
      alternate={{ text: '¿Ya la recordaste?', linkText: 'Inicia sesión', href: '/login' }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}

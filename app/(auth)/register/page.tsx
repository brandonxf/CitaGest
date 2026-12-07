import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'

export const metadata = {
  title: 'Crear Cuenta | CitaGest',
  description: 'Crea tu cuenta de profesional y comienza a recibir reservas',
}

export default function RegisterPage() {
  return (
    <AuthShell
      title={<>Crea tu cuenta <span className="text-primary">gratis.</span></>}
      subtitle="Completa tus datos para comenzar."
      alternate={{ text: '¿Ya tienes cuenta?', linkText: 'Inicia sesión', href: '/login' }}
      footnote={
        <>
          Al registrarte, aceptas nuestros{' '}
          <Link href="/terms" className="text-primary underline-offset-4 hover:underline">
            Términos de Servicio
          </Link>{' '}
          y{' '}
          <Link href="/privacy" className="text-primary underline-offset-4 hover:underline">
            Política de Privacidad
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  )
}

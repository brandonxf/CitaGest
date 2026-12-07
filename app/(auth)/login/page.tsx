import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'

export const metadata = {
  title: 'Iniciar Sesión | CitaGest',
  description: 'Accede a tu panel de profesional',
}

export default function LoginPage() {
  return (
    <AuthShell
      title={<>Bienvenido <span className="text-primary">de vuelta.</span></>}
      subtitle="Ingresa tus datos para continuar."
      alternate={{ text: '¿Sin cuenta?', linkText: 'Regístrate', href: '/register' }}
      footnote={
        <Link href="/forgot-password" className="text-primary underline-offset-4 hover:underline">
          ¿Olvidaste tu contraseña?
        </Link>
      }
    >
      <LoginForm />
    </AuthShell>
  )
}

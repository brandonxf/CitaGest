<div align="center">

# CitaGest

**Reservas online para profesionales independientes.**
Tus clientes agendan solos, tú te enfocas en atenderlos.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-preparado-635BFF?logo=stripe&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-gestor-F69220?logo=pnpm&logoColor=white)
![Último commit](https://img.shields.io/github/last-commit/brandonxf/CitaGest)

</div>

---

## ¿Qué es CitaGest?

CitaGest es una plataforma web para que psicólogos, fisioterapeutas, nutricionistas, entrenadores y otros profesionales independientes **gestionen su agenda sin llamadas ni mensajes de ida y vuelta**.

Cada profesional recibe su propia página pública de reservas. Sus clientes eligen un servicio, ven los horarios libres y reservan en pocos clics, a cualquier hora y desde cualquier dispositivo. El profesional ve todo en un panel ordenado.

## ¿Cómo funciona?

1. **El profesional se registra** y obtiene un enlace propio para compartir (por ejemplo, en su Instagram o WhatsApp).
2. **Configura sus servicios y horarios**: qué ofrece, cuánto dura, cuánto cuesta y qué días y horas atiende.
3. **Los clientes reservan solos** desde ese enlace, sin crear cuenta.
4. **El profesional gestiona sus citas** desde el panel: las confirma, cancela o marca como completadas.

## ¿Qué puedes hacer con CitaGest?

**Si eres profesional**

- Tener una página pública de reservas con tu nombre.
- Definir tus servicios con duración y precio.
- Marcar tus horarios de atención semanales.
- Ver y administrar todas tus citas.
- Llevar un registro de tus clientes.

**Si eres cliente**

- Reservar una cita en pocos clics, sin llamadas ni mensajes.
- Elegir el servicio y el horario que más te convenga.

## Estado del proyecto

CitaGest está **en desarrollo activo**. El cobro de reservas con Stripe está planeado y su base está preparada, pero todavía no está activo.

---

# Para desarrolladores

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Server Actions, Turbopack) |
| UI | React 19, Tailwind CSS 4, [shadcn/ui](https://ui.shadcn.com/) + Radix UI, lucide-react |
| Formularios | react-hook-form + zod |
| Base de datos | PostgreSQL en [Neon](https://neon.tech/) (`@neondatabase/serverless`) |
| Autenticación | `jsonwebtoken` + `bcryptjs` (JWT en cookie `httpOnly`) |
| Pagos | Stripe (dependencias instaladas, integración pendiente) |
| Lenguaje | TypeScript |
| Gestor de paquetes | pnpm |

## Requisitos

- [Node.js](https://nodejs.org/) 20 o superior
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
- Una base de datos PostgreSQL (un proyecto gratuito en [Neon](https://neon.tech/) sirve)

## Puesta en marcha

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/brandonxf/CitaGest.git
   cd CitaGest
   pnpm install
   ```

2. Crea un archivo `.env.local` en la raíz con las variables de entorno:

   ```env
   DATABASE_URL="postgresql://usuario:contraseña@host/basededatos?sslmode=require"
   JWT_SECRET="una-cadena-larga-y-aleatoria"
   BREVO_API_KEY="tu-api-key-de-brevo"
   EMAIL_FROM="remitente-verificado@ejemplo.com"
   ```

   | Variable | Descripción |
   | --- | --- |
   | `DATABASE_URL` | Cadena de conexión de Postgres/Neon. **Obligatoria**: sin ella, las rutas que usan la base de datos devuelven error 500. |
   | `JWT_SECRET` | Secreto para firmar los tokens de sesión. Si no se define se usa un valor por defecto inseguro, así que **defínelo siempre en producción**. |
   | `BREVO_API_KEY` | API key de [Brevo](https://www.brevo.com/) para enviar el código de registro. Sin ella, en desarrollo el código se imprime en la consola. |
   | `EMAIL_FROM` | Correo remitente, verificado en Brevo. |

3. Crea las tablas en tu base de datos. El repositorio no incluye migraciones; las tablas y columnas que espera la aplicación están definidas en los tipos de [`lib/db.ts`](lib/db.ts). La tabla de códigos de registro está en [`scripts/email-verifications.sql`](scripts/email-verifications.sql).

4. Inicia el servidor de desarrollo:

   ```bash
   pnpm dev
   ```

   Abre [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm start` | Sirve el build de producción |
| `pnpm lint` | Ejecuta ESLint |

## Estructura del proyecto

```
app/
  (auth)/login, register   Páginas de acceso
  [slug]/                  Página pública de reservas de cada profesional
  dashboard/               Panel privado (reservas, servicios, disponibilidad, clientes, ajustes)
  actions/                 Server Actions (auth, bookings, services, availability, profile)
  page.tsx                 Landing
components/
  auth/ dashboard/ pro/    Componentes de cada área
  ui/                      Componentes base (shadcn/ui)
lib/
  db.ts                    Cliente Neon, tipos y consultas
  auth.ts                  Hash de contraseñas, JWT y cookie de sesión
```

## Despliegue

Pensado para desplegarse en [Vercel](https://vercel.com/). Define `DATABASE_URL` y `JWT_SECRET` en las variables de entorno del proyecto antes del primer despliegue.

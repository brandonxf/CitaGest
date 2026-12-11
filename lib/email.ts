// Envío de correos con la API de Brevo (https://developers.brevo.com)

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

// Diseño editorial: marca arriba, título grande y el código sobre una franja azul.
// Con tablas y estilos en línea, que es lo que entienden los clientes de correo.
type CodeEmail = { subject: string; heading: string; intro: string; steps: string[]; ignore: string }

const codeTemplate = ({ heading, intro, steps, ignore }: CodeEmail, code: string) => `<!DOCTYPE html>
<html lang="es">
<body style="margin:0;padding:0;background:#ffffff;font-family:Roboto,'Segoe UI',Helvetica,Arial,sans-serif;color:#111827">
  <div style="display:none;max-height:0;overflow:hidden">Tu código es ${code}. Vence en 10 minutos.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;text-align:left;font-family:Roboto,'Segoe UI',Helvetica,Arial,sans-serif">
        <tr><td style="padding:28px 32px;border-bottom:1px solid #e5e7eb;font-size:18px;font-weight:bold;letter-spacing:-0.3px">
          Cita<span style="color:#2563eb">Gest</span>
        </td></tr>
        <tr><td style="padding:40px 32px 28px">
          <h1 style="margin:0;font-family:Roboto,'Segoe UI',Helvetica,Arial,sans-serif;font-size:30px;font-weight:600;letter-spacing:-0.5px;line-height:1.25">${heading}</h1>
          <p style="margin:16px 0 0;font-size:15px;line-height:1.6;color:#4b5563">${intro}</p>
        </td></tr>
        <tr><td style="background:#1e3a8a;padding:28px 32px">
          <div style="font-size:13px;color:#bfdbfe">Tu código</div>
          <div style="font-size:44px;font-weight:bold;letter-spacing:12px;color:#ffffff;padding-top:6px">${code}</div>
          <div style="font-size:13px;color:#bfdbfe;padding-top:6px">Válido por 10 minutos</div>
        </td></tr>
        ${steps.length === 0 ? '' : `
        <tr><td style="padding:32px 32px 8px;font-size:15px;font-weight:bold">Después de confirmar</td></tr>
        <tr><td style="padding:0 32px 28px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#4b5563">
            ${steps
              .map((step, i) => `<tr>
              <td width="36" style="padding:12px 0;border-bottom:1px solid #e5e7eb;font-family:Roboto,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;font-weight:600;color:#2563eb">${i + 1}</td>
              <td style="padding:12px 0;border-bottom:1px solid #e5e7eb">${step}</td>
            </tr>`)
              .join('')}
          </table>
        </td></tr>
        `}
        <tr><td style="padding:0 32px 32px;font-size:12px;line-height:1.6;color:#9ca3af">
          ${ignore} Nadie de CitaGest te pedirá este código.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`

async function sendCodeEmail(email: string, name: string, code: string, content: CodeEmail) {
  const apiKey = process.env.BREVO_API_KEY
  const from = process.env.EMAIL_FROM

  if (!apiKey || !from) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Faltan BREVO_API_KEY o EMAIL_FROM')
    }
    console.log(`\n[correo no configurado] Código para ${email}: ${code}\n`)
    return
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'CitaGest', email: from },
      to: [{ email, name }],
      subject: content.subject,
      htmlContent: codeTemplate(content, code),
    }),
  })

  if (!response.ok) {
    throw new Error(`Brevo respondió ${response.status}: ${await response.text()}`)
  }
}

export function sendVerificationCode(email: string, name: string, code: string) {
  return sendCodeEmail(email, name, code, {
    subject: `${code} es tu código de CitaGest`,
    heading: `Confirma tu correo,<br>${escapeHtml(name)}.`,
    intro: 'Escribe este código en la página de registro y tu agenda quedará lista para recibir reservas.',
    steps: [
      'Crea tus servicios con su duración y precio',
      'Marca los días y horas en que atiendes',
      'Comparte tu enlace para que te reserven',
    ],
    ignore: 'Si no pediste esta cuenta, ignora este correo.',
  })
}

export function sendPasswordResetCode(email: string, name: string, code: string) {
  return sendCodeEmail(email, name, code, {
    subject: `${code} es tu código para cambiar la contraseña`,
    heading: `Cambia tu contraseña,<br>${escapeHtml(name)}.`,
    intro: 'Escribe este código en CitaGest y elige una contraseña nueva.',
    steps: [],
    ignore: 'Si no pediste el cambio, ignora este correo: tu contraseña sigue igual.',
  })
}

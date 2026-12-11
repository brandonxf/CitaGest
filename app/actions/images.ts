"use server"

import { sql } from "@/lib/db"
import { getCurrentProfessional } from "@/lib/auth"
import { revalidatePath } from "next/cache"

// Las imágenes llegan ya reducidas desde el navegador y se guardan en la base de datos
const MAX_LENGTH = { avatar: 300_000, logo: 300_000, banner: 700_000 }
const DATA_URL = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/

export async function updateProfileImage(kind: "avatar" | "logo" | "banner", image: string | null) {
  const professional = await getCurrentProfessional()
  if (!professional) {
    throw new Error("No autorizado")
  }

  if (image !== null && (!(kind in MAX_LENGTH) || image.length > MAX_LENGTH[kind] || !DATA_URL.test(image))) {
    throw new Error("La imagen no es válida o es demasiado grande")
  }

  if (kind === "logo") {
    await sql`UPDATE professionals SET logo_url = ${image}, updated_at = NOW() WHERE id = ${professional.id}`
  } else if (kind === "banner") {
    await sql`UPDATE professionals SET banner_url = ${image}, updated_at = NOW() WHERE id = ${professional.id}`
  } else {
    await sql`UPDATE professionals SET avatar_url = ${image}, updated_at = NOW() WHERE id = ${professional.id}`
  }

  revalidatePath("/dashboard", "layout")
  revalidatePath(`/${professional.slug}`)
}

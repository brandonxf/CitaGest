"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ImagePlus, Loader2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { updateProfileImage } from "@/app/actions/images"
import { cn } from "@/lib/utils"

type Kind = "avatar" | "logo" | "banner"

// Tamaño máximo y proporción de recorte (el logo no se recorta)
const FORMATS: Record<Kind, { max: number; ratio: number | null; quality: number }> = {
  avatar: { max: 320, ratio: 1, quality: 0.85 },
  logo: { max: 320, ratio: null, quality: 0.85 },
  banner: { max: 1400, ratio: 3, quality: 0.8 },
}

async function resize(file: File, kind: Kind): Promise<string> {
  const { max, ratio, quality } = FORMATS[kind]
  const bitmap = await createImageBitmap(file)
  let w = bitmap.width
  let h = bitmap.height
  if (ratio) {
    w = Math.min(bitmap.width, bitmap.height * ratio)
    h = w / ratio
  }
  const scale = Math.min(1, max / Math.max(w, h))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  canvas
    .getContext("2d")!
    .drawImage(bitmap, (bitmap.width - w) / 2, (bitmap.height - h) / 2, w, h, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL("image/webp", quality)
}

export function ImageUpload({
  kind,
  title,
  hint,
  current,
}: {
  kind: Kind
  title: string
  hint: string
  current: string | null
}) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const [image, setImage] = useState(current)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(next: () => Promise<string | null>) {
    setLoading(true)
    setError(null)
    try {
      const value = await next()
      await updateProfileImage(kind, value)
      setImage(value)
      router.refresh()
    } catch {
      setError("No se pudo guardar la imagen. Prueba con otra en JPG o PNG.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <span
        className={cn(
          "flex h-20 shrink-0 items-center justify-center overflow-hidden bg-muted/60 text-muted-foreground",
          kind === "banner" ? "w-40" : "w-20",
          kind === "avatar" ? "rounded-full" : "rounded-2xl"
        )}
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={title} className={cn("h-full w-full", kind === "logo" ? "object-contain p-1.5" : "object-cover")} />
        ) : (
          <ImagePlus className="h-5 w-5" />
        )}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={loading} onClick={() => input.current?.click()}>
            {image ? "Cambiar" : "Subir imagen"}
          </Button>
          {image && (
            <Button type="button" variant="ghost" size="sm" disabled={loading} onClick={() => save(async () => null)}>
              <Trash2 className="h-4 w-4" />
              Quitar
            </Button>
          )}
        </div>
        {error && <p role="alert" className="mt-1 text-xs text-destructive">{error}</p>}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (file) save(() => resize(file, kind))
        }}
      />
    </div>
  )
}

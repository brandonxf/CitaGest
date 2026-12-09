"use client"

import { useEffect } from "react"

// Las secciones por debajo del hero aparecen al entrar en pantalla.
// Se ocultan solo desde aquí (con JS), así que sin JS el contenido sigue visible.
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const targets = document.querySelectorAll<HTMLElement>("main > section:not(:first-child)")
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("reveal-in")
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.12 }
    )
    targets.forEach((el) => {
      el.classList.add("reveal-pending")
      observer.observe(el)
    })
    return () => {
      observer.disconnect()
      targets.forEach((el) => el.classList.remove("reveal-pending", "reveal-in"))
    }
  }, [])
  return null
}

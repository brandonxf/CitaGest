"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Lazo 3D (símbolo infinito) grueso en primer plano (imagen estática renderizada con three.js).
 * - Sombreado propio: azul profundo, sombras casi negras, contraluz blanco-lavanda.
 * - Oclusión donde una banda pasa sobre la otra.
 * - Una copia desenfocada tapa el lado izquierdo (profundidad de campo).
 * three se carga en diferido y se dibuja una sola vez (y al cambiar de tamaño).
 */

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const SAMPLES = 160
const REST_LIGHT: [number, number, number] = [-0.35, 0.8, 0.55]

const vertexShader = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vPos;
  varying float vU;
  void main() {
    vPos = position;
    vU = uv.x;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uDark;
  uniform vec3 uMid;
  uniform vec3 uLight;
  uniform vec3 uRim;
  uniform vec3 uL;
  uniform vec3 uPts[${SAMPLES}];
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vPos;
  varying float vU;
  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(vV);
    vec3 L = normalize(uL);

    float d = pow(dot(n, L) * 0.5 + 0.5, 1.75);
    vec3 col = mix(uDark, uMid, smoothstep(0.03, 0.65, d));
    col = mix(col, uLight, smoothstep(0.66, 1.0, d) * 0.9);

    // Contraluz: borde blanco-lavanda hacia la izquierda y abajo
    float f = pow(1.0 - max(dot(n, v), 0.0), 2.0);
    float back = smoothstep(-0.2, 0.9, -n.x * 0.8 - n.y * 0.35);
    col += uRim * f * (0.1 + 1.05 * back);

    // Brillo suave en la parte alta de la banda
    vec3 h = normalize(L + v);
    col += vec3(0.7, 0.72, 1.0) * pow(max(dot(n, h), 0.0), 28.0) * 0.38;

    // Oclusión: oscurece donde otra parte del nudo queda cerca
    float occ = 0.0;
    for (int i = 0; i < ${SAMPLES}; i++) {
      float du = abs(float(i) / ${SAMPLES}.0 - vU);
      du = min(du, 1.0 - du);
      if (du > 0.1) {
        float k = max(0.0, 1.0 - length(vPos - uPts[i]) / 2.0);
        occ += k * k;
      }
    }
    occ = clamp(occ * 0.36, 0.0, 1.0);
    col = mix(col, uDark, occ * 0.94);

    gl_FragColor = vec4(col, 1.0);
  }
`

export function HeroKnot({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      const THREE = await import("three")
      if (disposed) return

      let renderer: import("three").WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" })
      } catch {
        return // sin WebGL: el hero sigue funcionando sin la forma
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setClearColor(0x000000, 0)
      const canvas = renderer.domElement
      canvas.style.cssText = "display:block;width:100%;height:100%"
      host.appendChild(canvas)

      // Copia 2D que se desenfoca por CSS: profundidad de campo en el lado izquierdo.
      const blur = document.createElement("canvas")
      blur.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;filter:blur(9px);" +
        "-webkit-mask-image:linear-gradient(100deg,#000 0%,#000 14%,transparent 46%);" +
        "mask-image:linear-gradient(100deg,#000 0%,#000 14%,transparent 46%)"
      host.appendChild(blur)

      // Lazo (símbolo infinito): lemniscata con desnivel en Z para que una banda pase sobre la otra.
      const A = 1.8
      const pts: import("three").Vector3[] = []
      const N = 320
      for (let i = 0; i < N; i++) {
        const t = (i / N) * Math.PI * 2
        const d = 1 + Math.sin(t) ** 2
        pts.push(new THREE.Vector3((A * Math.cos(t)) / d, (A * Math.sin(t) * Math.cos(t)) / d, 0.95 * Math.sin(t)))
      }
      const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal")
      const geometry = new THREE.TubeGeometry(curve, 520, 0.56, 110, true)

      const samples: import("three").Vector3[] = []
      for (let i = 0; i < SAMPLES; i++) samples.push(curve.getPointAt(i / SAMPLES))

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uDark: { value: new THREE.Vector3(...rgb("#04032b")) },
          uMid: { value: new THREE.Vector3(...rgb("#3b31ec")) },
          uLight: { value: new THREE.Vector3(...rgb("#7d79ff")) },
          uRim: { value: new THREE.Vector3(...rgb("#d6d4ff")) },
          uPts: { value: samples },
          uL: { value: new THREE.Vector3(...REST_LIGHT) },
        },
      })

      const mesh = new THREE.Mesh(geometry, material)
      mesh.rotation.set(0.38, -0.28, 0.42)
      const scene = new THREE.Scene()
      scene.add(mesh)
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
      camera.position.set(-0.75, -0.1, 8.1)

      const draw = () => {
        renderer.render(scene, camera)
        if (blur.width !== canvas.width) blur.width = canvas.width
        if (blur.height !== canvas.height) blur.height = canvas.height
        blur.getContext("2d")?.drawImage(canvas, 0, 0)
      }
      const resize = () => {
        const w = host.clientWidth
        const h = host.clientHeight
        if (!w || !h) return
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        // En pantallas estrechas se aleja la cámara para que la forma quepa.
        camera.position.z = camera.aspect < 1.15 ? 8.1 / Math.max(camera.aspect / 1.15, 0.6) : 8.1
        camera.position.x = camera.aspect < 1.15 ? -0.4 : -0.75
        camera.updateProjectionMatrix()
        draw()
      }
      const ro = new ResizeObserver(resize)
      ro.observe(host)
      resize()

      // La forma no se mueve: solo la luz sigue al cursor (con inercia) y vuelve a su sitio al salir.
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const light = material.uniforms.uL.value as import("three").Vector3
      const target = new THREE.Vector3(...REST_LIGHT)
      let raf = 0
      const tick = () => {
        raf = 0
        light.lerp(target, 0.1)
        draw()
        if (light.distanceTo(target) > 0.002) raf = requestAnimationFrame(tick)
      }
      const kick = () => {
        if (!raf) raf = requestAnimationFrame(tick)
      }
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return
        const r = host.getBoundingClientRect()
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
        if (inside) {
          const nx = ((e.clientX - r.left) / r.width - 0.5) * 2
          const ny = -((e.clientY - r.top) / r.height - 0.5) * 2
          target.set(nx * 1.7, ny * 1.7 + 0.1, 0.45).normalize()
        } else {
          target.set(...REST_LIGHT).normalize()
        }
        kick()
      }
      const onLeave = () => {
        target.set(...REST_LIGHT).normalize()
        kick()
      }
      if (!reduced) {
        window.addEventListener("pointermove", onMove, { passive: true })
        document.documentElement.addEventListener("pointerleave", onLeave)
      }

      cleanup = () => {
        ro.disconnect()
        window.removeEventListener("pointermove", onMove)
        document.documentElement.removeEventListener("pointerleave", onLeave)
        if (raf) cancelAnimationFrame(raf)
        geometry.dispose()
        material.dispose()
        renderer.dispose()
        canvas.remove()
        blur.remove()
      }
    })()

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return <div ref={hostRef} aria-hidden className={cn("pointer-events-none relative", className)} />
}

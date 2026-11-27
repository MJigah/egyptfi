"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "framer-motion"
import { loadImages, loadMatter, startPhysics, startStatic } from "@/components/landing/sticker-engine"
import { cn } from "@/lib/utils"

export function StickerWall({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!container || !canvas || !ctx) return

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const lowPower =
      reduceMotion === true || connection?.saveData === true || (navigator.hardwareConcurrency ?? 4) <= 2

    let disposed = false
    let cleanup = () => {}

    Promise.all([lowPower ? null : loadMatter(), loadImages()])
      .then(([matter, images]) => {
        if (disposed) return
        cleanup = matter
          ? startPhysics(matter, images, canvas, container, ctx)
          : startStatic(images, canvas, container, ctx)
      })
      .catch(() => {
        // Decorative: if an image or the physics library fails to load, the hero stays empty.
      })

    return () => {
      disposed = true
      cleanup()
    }
  }, [reduceMotion])

  return (
    <div ref={containerRef} aria-hidden className={cn("overflow-hidden", className)}>
      {/* pan-y keeps vertical page scrolling working on touch devices */}
      <canvas ref={canvasRef} className="block h-full w-full" style={{ touchAction: "pan-y" }} />
    </div>
  )
}

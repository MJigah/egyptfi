"use client"

import { useRef, useState, type ReactNode } from "react"
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion"
import { cn } from "@/lib/utils"

interface MarqueeProps {
  children: ReactNode
  className?: string
  /** Pixels per second. */
  speed?: number
  reverse?: boolean
}

/**
 * Endless horizontal ticker. Pauses on hover/focus; with reduced motion it
 * stops and becomes a horizontally scrollable row. The duplicate copy is aria-hidden.
 */
export function Marquee({
  children,
  className,
  speed = 40,
  reverse = false,
}: MarqueeProps) {
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useAnimationFrame((_, delta) => {
    if (reduceMotion || paused || !trackRef.current) return
    // Two identical copies, each ending in the same padding, so half the track is one exact period.
    const period = trackRef.current.scrollWidth / 2
    if (!period) return
    let next = x.get() + (reverse ? 1 : -1) * speed * (delta / 1000)
    if (next <= -period) next += period
    if (next > 0) next -= period
    x.set(next)
  })

  return (
    <div
      className={cn(
        "[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]",
        reduceMotion ? "overflow-x-auto" : "overflow-hidden",
        className,
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <motion.div ref={trackRef} style={{ x }} className="flex w-max">
        <div className="flex shrink-0 gap-10 pr-10">{children}</div>
        {!reduceMotion && (
          <div className="flex shrink-0 gap-10 pr-10" aria-hidden>
            {children}
          </div>
        )}
      </motion.div>
    </div>
  )
}

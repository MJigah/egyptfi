"use client"

import { useEffect, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { StickerWall } from "@/components/landing/sticker-wall"
import { authScene } from "@/components/auth/auth-scene"
import { useIsMobile } from "@/hooks/use-mobile"
import { spring, transition } from "@/lib/motion"

interface AuthShellProps {
  /** The falling-art panel. Off on the success step, where the design is a single centred column. */
  showPanel?: boolean
  children: ReactNode
}

/**
 * Page frame for sign up and sign in (Figma node 1898:1734).
 * Desktop: art panel (655) and form column (545) side by side with 40px between them.
 * Mobile: form only, the art is not rendered at all so no physics runs on phones.
 * `--auth-bg` is the page colour; floating field labels use it to cut the notch in their border.
 */
export function AuthShell({ showPanel = true, children }: AuthShellProps) {
  const isMobile = useIsMobile()
  // useIsMobile reads false until mounted; wait one commit so phones never start the physics engine.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const panelVisible = showPanel && mounted && !isMobile

  return (
    <main className="min-h-svh bg-[var(--auth-bg)] [--auth-bg:var(--surface)] md:[--auth-bg:var(--background)]">
      <div className="mx-auto flex min-h-svh w-full max-w-[1440px] items-center gap-10 px-[18px] py-14 md:px-10 md:py-10 lg:p-[100px]">
        <AnimatePresence initial={false}>
          {panelVisible && (
            <motion.div
              key="panel"
              aria-hidden
              className="relative min-h-[560px] flex-[655_1_0] self-stretch overflow-clip bg-surface lg:min-h-[665px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition.slow}
            >
              <StickerWall scene={authScene} className="absolute inset-0" />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div layout="position" transition={spring} className="mx-auto w-full max-w-[545px] flex-[545_1_0] md:p-10">
          {children}
        </motion.div>
      </div>
    </main>
  )
}

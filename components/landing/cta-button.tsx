"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { transition } from "@/lib/motion"

interface CtaButtonProps {
  children: ReactNode
  /** Renders a link instead of a button when set. */
  href?: string
  onClick?: () => void
  className?: string
}

/** The pill call-to-action from the Figma design ("PRY BTN"): ink pill with an up-right arrow. */
export function CtaButton({ children, href, onClick, className }: CtaButtonProps) {
  const classes = cn(
    "h-14 min-w-[180px] gap-2.5 rounded-full px-[30px] py-2.5 font-inter text-base font-normal md:h-20 md:min-w-[215px]",
    className,
  )
  const content = (
    <>
      {children}
      <Image
        src="/landing/icons/arrow-down-right.svg"
        alt=""
        width={22}
        height={22}
        aria-hidden
        className="-rotate-90 dark:invert"
      />
    </>
  )

  return (
    <motion.div
      className="inline-flex"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={transition.fast}
    >
      {href ? (
        <Button asChild className={classes}>
          <Link href={href}>{content}</Link>
        </Button>
      ) : (
        <Button onClick={onClick} className={classes}>
          {content}
        </Button>
      )}
    </motion.div>
  )
}

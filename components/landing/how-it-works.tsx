"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { FadeIn } from "@/components/motion/fade-in"
import { cn } from "@/lib/utils"
import { revealViewport, transition } from "@/lib/motion"

interface Step {
  title: string
  body: string
  src: string
  tint: string
  imageSide: "left" | "right"
  /** Image square placement inside the 620x465 Figma panel, in panel pixels. */
  image: { x: number; y: number; size: number }
}

const steps: Step[] = [
  {
    title: "Create a payment",
    body: "Set an amount, share a link or QR code. No wallet setup required on your end.",
    src: "/landing/step-create-payment.png",
    tint: "bg-tint-pink",
    imageSide: "left",
    image: { x: 72, y: 51, size: 482 },
  },
  {
    title: "Customer pays",
    body: "They choose a supported asset and network and confirm . EgyptFi validates it before anything is marked complete.",
    src: "/landing/step-customer-pays.png",
    tint: "bg-tint-lavender",
    imageSide: "right",
    image: { x: 62.5, y: 26, size: 544 },
  },
  {
    title: "Settled in USDC",
    body: "Converted and routed to your balance on Starknet — one settlement asset, regardless of what the customer paid with.",
    src: "/landing/step-settled-usdc.png",
    tint: "bg-tint-violet",
    imageSide: "left",
    image: { x: 120, y: 137, size: 396 },
  },
  {
    title: "Manage & grow",
    body: "Track everything from one dashboard, and put eligible idle funds to work in approved treasury products.",
    src: "/landing/step-manage-grow.png",
    tint: "bg-tint-sky",
    imageSide: "right",
    image: { x: 88, y: 93, size: 421 },
  },
]

const PANEL_W = 620
const PANEL_H = 465

function StepVisual({ step }: { step: Step }) {
  const { x, y, size } = step.image
  return (
    <div className="relative aspect-[620/465] w-full overflow-hidden">
      <div
        aria-hidden
        className={cn(
          "absolute bottom-0 left-[9.6%] h-[70.1%] w-[80.8%] rounded-t-3xl md:rounded-t-[40px]",
          step.tint,
        )}
      />
      <motion.div
        className="absolute"
        style={{
          left: `${(x / PANEL_W) * 100}%`,
          top: `${(y / PANEL_H) * 100}%`,
          width: `${(size / PANEL_W) * 100}%`,
          height: `${(size / PANEL_H) * 100}%`,
        }}
        initial={{ opacity: 0, y: 32, scale: 0.94 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={revealViewport}
        transition={{ ...transition.slow, delay: 0.1 }}
      >
        <Image
          src={step.src}
          alt=""
          width={1254}
          height={1254}
          className="pointer-events-none h-full w-full max-w-none object-contain"
        />
      </motion.div>
    </div>
  )
}

function StepCard({ step, index }: { step: Step; index: number }) {
  const imageLeft = step.imageSide === "left"
  return (
    <FadeIn className="mx-auto w-full max-w-[1242px]">
      <article
        className="grid overflow-hidden rounded-t-[32px] border border-border md:grid-cols-2 md:rounded-t-[50px]"
        aria-label={`Step ${index + 1}: ${step.title}`}
      >
        <div
          className={cn(
            "order-1 flex flex-col justify-between gap-12 px-6 py-8 md:px-[30px] md:py-[50px]",
            imageLeft ? "md:order-2 md:border-l md:border-border" : "md:order-1",
          )}
        >
          <h3 className="font-display text-2xl font-bold text-foreground md:text-[30px]">{step.title}</h3>
          <p className="font-body text-lg text-muted-foreground md:text-[22px]">{step.body}</p>
        </div>
        <div
          className={cn(
            "order-2 border-t border-border md:border-t-0",
            imageLeft ? "md:order-1" : "md:order-2 md:border-l md:border-border",
          )}
        >
          <StepVisual step={step} />
        </div>
      </article>
    </FadeIn>
  )
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-surface px-4 py-16 md:px-[100px] md:py-[100px]">
      <FadeIn className="mx-auto flex max-w-[787px] flex-col items-center gap-2.5 text-center">
        <p className="font-body text-lg text-foreground md:text-[22px]">How it works</p>
        <h2 className="font-display text-2xl font-medium text-foreground md:text-[30px]">
          From a customer&apos;s payment to a settled balance
        </h2>
        <p className="font-body text-lg text-muted-foreground md:text-[22px]">
          The blockchain routing happens underneath — you only ever see a clean, predictable result.
        </p>
      </FadeIn>

      <div className="mt-12 flex flex-col gap-12 md:mt-[60px] lg:gap-[140px]">
        {steps.map((step, i) => (
          <StepCard key={step.title} step={step} index={i} />
        ))}
      </div>
    </section>
  )
}

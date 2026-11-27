"use client"

import { CtaButton } from "@/components/landing/cta-button"
import { FadeIn } from "@/components/motion/fade-in"

interface AboutProps {
  onGetStarted: () => void
}

export function About({ onGetStarted }: AboutProps) {
  return (
    <section id="about" className="bg-background px-4 py-16 md:px-[100px] md:py-[100px]">
      <FadeIn className="mx-auto flex max-w-[787px] flex-col items-center gap-2.5 text-center">
        <p className="font-body text-lg text-muted-foreground md:text-[22px]">About</p>
        <h2 className="font-display text-2xl font-medium text-foreground md:text-[30px]">Why EgyptFi exists</h2>
        <p className="font-body text-lg text-muted-foreground md:text-[22px] md:leading-9">
          To simplify digital-asset payments and treasury management for businesses, by hiding blockchain complexity
          behind a secure, privacy-conscious web application, starting with digitally native and cross-border Nigerian
          businesses.
        </p>
      </FadeIn>

      <FadeIn className="mx-auto mt-12 flex max-w-[1150px] flex-col items-center gap-[22px] rounded-[28px] bg-tint-lavender/50 px-6 py-12 text-center md:mt-[30px] md:min-h-[336px] md:justify-center md:rounded-[40px] md:px-[30px] md:py-[50px]">
        <h2 className="font-display text-2xl font-medium text-foreground md:text-[30px]">
          Start accepting digital-asset payments
        </h2>
        <p className="max-w-[900px] font-body text-lg text-muted-foreground md:text-[22px]">
          Tiered verification means you can start small and grow into higher limits as your business does.
        </p>
        <CtaButton onClick={onGetStarted}>Create account</CtaButton>
      </FadeIn>
    </section>
  )
}

"use client"

import Image from "next/image"
import Link from "next/link"
import { FadeIn } from "@/components/motion/fade-in"
import { FooterWordmark } from "@/components/landing/footer-wordmark"

interface LandingFooterProps {
  onScrollToSection: (sectionId: string) => void
}

type FooterItem =
  | { label: string; scrollTo: string }
  | { label: string; href: string }
  /** No destination exists yet: rendered as plain text rather than a dead link. */
  | { label: string }

const columns: { heading: string; items: FooterItem[] }[] = [
  {
    heading: "PRODUCT",
    items: [{ label: "Features", scrollTo: "why-egyptfi" }, { label: "Pricing", href: "/pricing" }, { label: "Roadmap" }],
  },
  { heading: "COMPANY", items: [{ label: "About", scrollTo: "about" }, { label: "Contact" }] },
  { heading: "RESOURCES", items: [{ label: "Guides", href: "/docs" }, { label: "Help centre" }] },
  { heading: "LEGAL", items: [{ label: "Privacy" }, { label: "Terms" }, { label: "Cookies" }] },
]

const itemClass = "font-body text-base font-semibold text-foreground/80"
const linkClass = `${itemClass} transition-colors hover:text-foreground`

export function LandingFooter({ onScrollToSection }: LandingFooterProps) {
  return (
    <footer className="bg-surface px-4 py-12 md:px-[100px] md:py-[100px]">
      <div className="mx-auto max-w-[1240px]">
        <FadeIn className="grid grid-cols-2 gap-x-6 gap-y-10 border-b-[0.6px] border-border pb-10 md:flex md:justify-between md:gap-0 md:pb-2.5">
          {columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading} className="flex flex-col gap-5">
              <p className="font-inter text-base text-muted-foreground">{column.heading}</p>
              <ul className="flex flex-col gap-2.5">
                {column.items.map((item) => (
                  <li key={item.label}>
                    {"scrollTo" in item ? (
                      <button type="button" onClick={() => onScrollToSection(item.scrollTo)} className={linkClass}>
                        {item.label}
                      </button>
                    ) : "href" in item ? (
                      <Link href={item.href} className={linkClass}>
                        {item.label}
                      </Link>
                    ) : (
                      <span className={itemClass}>{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </FadeIn>

        <FooterWordmark className="my-4 text-[clamp(44px,14vw,220px)] leading-[0.85] tracking-[0.02em] text-foreground/80" />

        <div className="flex flex-col items-center justify-between gap-4 border-t-[0.6px] border-border pt-2.5 sm:flex-row">
          <div className="flex items-center gap-2.5 p-2.5">
            <Image
              src="/landing/icons/copyleft.svg"
              alt=""
              width={24}
              height={24}
              aria-hidden
              className="-scale-y-100 rotate-180 dark:invert"
            />
            <p className="font-body text-base tracking-[2px] text-muted-foreground md:text-xl">
              2026 EgyptFi. All rights reserved
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex min-h-11 items-center gap-2.5 rounded-full p-2.5 font-inter text-base tracking-[2px] text-foreground transition-colors hover:bg-accent md:text-xl"
          >
            Back to top
            <Image
              src="/landing/icons/arrow-circle-up.svg"
              alt=""
              width={24}
              height={24}
              aria-hidden
              className="dark:invert"
            />
          </button>
        </div>
      </div>
    </footer>
  )
}

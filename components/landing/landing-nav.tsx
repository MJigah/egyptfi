"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Menu } from "lucide-react"
import { SessionSignedIn, SessionSignedOut } from "@/components/session/session-provider"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { AccountMenu } from "@/components/landing/account-menu"
import { CtaButton, ctaCompactClass } from "@/components/landing/cta-button"

interface LandingNavProps {
  onGetStarted: () => void
  onLogin: () => void
  onScrollToSection: (sectionId: string) => void
}

const sectionLinks = [
  { label: "How it works", target: "how-it-works" },
  { label: "Product", target: "treasury" },
  { label: "Security", target: "why-egyptfi" },
]

const pageLinks = [
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
]

export function LandingNav({ onGetStarted, onLogin, onScrollToSection }: LandingNavProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  const go = (target: string) => {
    setMenuOpen(false)
    onScrollToSection(target)
  }

  return (
    <header className="relative z-10 mx-auto flex w-full max-w-[1282px] items-center justify-between px-4 py-4 md:px-0 md:py-0">
      <Link href="/" className="flex h-14 items-center md:h-20 md:w-[215px]" aria-label="EgyptFi home">
        <Image
          src="/landing/logo-egyptfi.png"
          alt="EgyptFi"
          width={1080}
          height={323}
          priority
          className="h-10 w-auto dark:hidden md:h-12"
        />
        <Image
          src="/egyptfi_white-03.png"
          alt="EgyptFi"
          width={626}
          height={626}
          priority
          className="hidden h-14 w-14 object-contain dark:block"
        />
      </Link>

      <nav aria-label="Primary" className="hidden items-center gap-[50px] md:flex">
        {sectionLinks.map((link) => (
          <button
            key={link.target}
            type="button"
            onClick={() => go(link.target)}
            className="font-body text-lg text-copy-tertiary transition-colors hover:text-foreground"
          >
            {link.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <SessionSignedOut>
          <Button
            variant="ghost"
            onClick={onLogin}
            className="hidden h-11 rounded-full px-4 text-sm md:inline-flex"
          >
            Sign in
          </Button>
          <div className="hidden md:block">
            <CtaButton onClick={onGetStarted} className={ctaCompactClass}>
              Get Started
            </CtaButton>
          </div>
        </SessionSignedOut>
        <SessionSignedIn>
          <div className="hidden md:block">
            <AccountMenu className={ctaCompactClass} />
          </div>
        </SessionSignedIn>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-11 w-11 md:hidden">
              <Menu className="h-6 w-6" aria-hidden />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="mt-8 flex flex-col gap-1">
              {sectionLinks.map((link) => (
                <button
                  key={link.target}
                  type="button"
                  onClick={() => go(link.target)}
                  className="min-h-11 rounded-md px-3 py-2 text-left text-base font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {link.label}
                </button>
              ))}
              {pageLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-md px-3 py-2 text-base font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-3 px-3">
              <SessionSignedOut>
                <Button
                  variant="outline"
                  className="h-12 rounded-full"
                  onClick={() => {
                    setMenuOpen(false)
                    onLogin()
                  }}
                >
                  Sign in
                </Button>
                <Button
                  className="h-12 rounded-full"
                  onClick={() => {
                    setMenuOpen(false)
                    onGetStarted()
                  }}
                >
                  Get Started
                </Button>
              </SessionSignedOut>
              <SessionSignedIn>
                <Button asChild className="h-12 rounded-full">
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Link>
                </Button>
              </SessionSignedIn>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

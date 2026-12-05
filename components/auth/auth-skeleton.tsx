"use client"

import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/** Loading state while Clerk initialises. Mirrors the email step so nothing shifts when it arrives. */
export function AuthSkeleton() {
  return (
    <div aria-busy aria-label="Loading" className="flex w-full flex-col gap-[60px]">
      <div className="flex flex-col items-center gap-5 md:gap-[30px]">
        <Skeleton className="h-9 w-3/4 rounded-full" />
        <Skeleton className="h-4 w-full rounded-full" />
      </div>
      <div className="flex flex-col gap-10">
        <Skeleton className="mt-2.5 h-[76px] w-full rounded-[36px] md:h-[86px] md:rounded-full" />
        <Skeleton className="h-[76px] w-full rounded-[36px] md:h-[86px] md:rounded-full" />
      </div>
      <div className="flex flex-col gap-10">
        <Skeleton className="h-5 w-full rounded-full" />
        <div className="flex gap-10">
          <Skeleton className="h-[76px] flex-1 rounded-[36px]" />
          <Skeleton className="h-[76px] flex-1 rounded-[36px]" />
        </div>
      </div>
    </div>
  )
}

/** Error state when sign-in could not start (for example the Clerk script was blocked). */
export function AuthLoadError() {
  return (
    <div role="alert" className="mx-auto flex max-w-[414px] flex-col items-center gap-6 text-center">
      <AlertCircle aria-hidden className="size-10 text-destructive" />
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[26px] font-semibold text-hero-title md:text-[30px]">
          We couldn’t load sign in
        </h1>
        <p className="font-sans text-base text-muted-foreground">
          Check your connection, turn off any ad blocker for this site, and try again.
        </p>
      </div>
      <Button className="h-12 rounded-full px-8 font-inter" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </div>
  )
}

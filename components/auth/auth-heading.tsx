import { cn } from "@/lib/utils"

interface AuthHeadingProps {
  title: string
  subtitle?: string
  /** Smaller title on phones (the verification screens use 22px against 30px for sign up). */
  compactTitle?: boolean
  /** Verification copy is Open Sans in the design; the sign-up subtitle is Inter. */
  subtitleFont?: "inter" | "sans"
  /** Hide the subtitle below md (the verify step repeats it under the envelope on phones). */
  subtitleDesktopOnly?: boolean
  className?: string
}

/** Title and subtitle block shared by every auth step. Manrope SemiBold title, muted body. */
export function AuthHeading({
  title,
  subtitle,
  compactTitle = false,
  subtitleFont = "inter",
  subtitleDesktopOnly = false,
  className,
}: AuthHeadingProps) {
  return (
    <div className={cn("flex w-full flex-col items-center gap-5 text-center md:gap-[30px]", className)}>
      <h1
        className={cn(
          "font-display font-semibold leading-[normal] text-hero-title md:text-[30px]",
          compactTitle ? "text-[22px]" : "text-[26px]",
        )}
      >
        {title}
      </h1>
      {subtitle && (
        <p
          className={cn(
            "max-w-full break-words leading-[normal] text-muted-foreground md:text-lg",
            subtitleFont === "inter" ? "font-inter text-sm" : "font-sans text-lg",
            subtitleDesktopOnly && "hidden md:block",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}

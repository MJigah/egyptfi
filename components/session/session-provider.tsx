"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth, useClerk } from "@clerk/nextjs"
import { useDisconnect } from "@starknet-react/core"
import { AuthManager } from "@/lib/auth-utils"
import { SIGN_IN_ROUTE, isGatedPath } from "@/lib/auth-routes"

export type MerchantSession = NonNullable<ReturnType<typeof AuthManager.getMerchantInfo>>

export type SessionStatus = "checking" | "signed-in" | "signed-out" | "expired" | "error"

type Verification = "unknown" | "valid" | "invalid" | "error"

interface SessionContextValue {
  status: SessionStatus
  merchant: MerchantSession | null
  /** Clears the merchant session, the wallet and the Clerk session, then returns to the landing page. */
  signOut: () => Promise<void>
  /** Clears whatever is left of an old session, then opens the sign-in flow. */
  startSignIn: () => Promise<void>
  /** Runs the server check again after an error. */
  recheck: () => void
}

const SessionContext = createContext<SessionContextValue | null>(null)

function readStoredMerchant(): MerchantSession | null {
  try {
    return AuthManager.getMerchantInfo()
  } catch {
    return null
  }
}

/**
 * One source of truth for who is signed in, shared by every page. Identity is the merchant session
 * (written by wallet login) verified against the server on gated routes. A Clerk session without a
 * merchant session is stale, so it is ended silently when a gated route is opened without one. Public pages
 * and the sign-in flow leave it alone: the sign-in dialog holds a Clerk session for a moment before the
 * merchant session is saved, and ending it there would cancel that sign-in.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const gated = isGatedPath(pathname)
  const { isLoaded, isSignedIn } = useAuth()
  const clerk = useClerk()
  const { disconnect } = useDisconnect()

  // The route whose stored session has been read. A render for a new route must not trust the merchant read for the old one.
  const [syncedPath, setSyncedPath] = useState<string | null>(null)
  const [merchant, setMerchant] = useState<MerchantSession | null>(null)
  const [verification, setVerification] = useState<Verification>("unknown")
  const [attempt, setAttempt] = useState(0)
  const clerkSignOut = useRef<Promise<void> | null>(null)

  const refreshStored = useCallback(() => {
    setMerchant(readStoredMerchant())
  }, [])

  useEffect(() => {
    refreshStored()
    setSyncedPath(pathname)
  }, [pathname, refreshStored])

  const hydrated = syncedPath === pathname

  useEffect(() => {
    window.addEventListener("storage", refreshStored)
    window.addEventListener("focus", refreshStored)
    return () => {
      window.removeEventListener("storage", refreshStored)
      window.removeEventListener("focus", refreshStored)
    }
  }, [refreshStored])

  const merchantKey = merchant?.walletAddress ?? null

  useEffect(() => {
    if (!gated || !merchantKey) {
      setVerification("unknown")
      return
    }
    let cancelled = false
    setVerification("unknown")
    AuthManager.isAuthenticated()
      .then((valid) => !cancelled && setVerification(valid ? "valid" : "invalid"))
      .catch(() => !cancelled && setVerification("error"))
    return () => {
      cancelled = true
    }
  }, [gated, merchantKey, attempt])

  const endClerkSession = useCallback((): Promise<void> => {
    if (!clerkSignOut.current) {
      clerkSignOut.current = clerk
        .signOut(async () => {})
        .catch(() => {})
        .finally(() => {
          clerkSignOut.current = null
        })
    }
    return clerkSignOut.current
  }, [clerk])

  useEffect(() => {
    if (!hydrated || !isLoaded || !isSignedIn || !gated) return
    if (merchant) return
    void endClerkSession()
  }, [hydrated, isLoaded, isSignedIn, gated, merchant, endClerkSession])

  const status: SessionStatus = !hydrated
    ? "checking"
    : !merchant
      ? gated && !isLoaded
        ? "checking"
        : "signed-out"
      : !gated || verification === "valid"
        ? "signed-in"
        : verification === "invalid"
          ? "expired"
          : verification === "error"
            ? "error"
            : "checking"

  const signOut = useCallback(async () => {
    AuthManager.clearAuth()
    setMerchant(null)
    disconnect()
    try {
      if (isSignedIn) await clerk.signOut({ redirectUrl: "/" })
      else router.replace("/")
    } catch {
      router.replace("/")
    }
  }, [clerk, disconnect, isSignedIn, router])

  const startSignIn = useCallback(async () => {
    AuthManager.clearAuth()
    setMerchant(null)
    if (isSignedIn) await endClerkSession()
    router.push(SIGN_IN_ROUTE)
  }, [endClerkSession, isSignedIn, router])

  const recheck = useCallback(() => setAttempt((n) => n + 1), [])

  const value = useMemo(
    () => ({ status, merchant, signOut, startSignIn, recheck }),
    [status, merchant, signOut, startSignIn, recheck],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext)
  if (!context) throw new Error("useSession must be used inside <SessionProvider>")
  return context
}

/** Renders children only when the visitor has a merchant session. Nothing while it is still being checked. */
export function SessionSignedIn({ children }: { children: ReactNode }) {
  return useSession().status === "signed-in" ? <>{children}</> : null
}

/** Renders children only when the visitor is signed out (or their session expired). */
export function SessionSignedOut({ children }: { children: ReactNode }) {
  const { status } = useSession()
  return status === "signed-out" || status === "expired" ? <>{children}</> : null
}

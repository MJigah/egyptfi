"use client"

import { useEffect, useState } from "react"
import { z } from "zod"

const kycSchema = z.object({ kycStatus: z.string().nullish() })

export interface KycState {
  status: string | null
  isLoading: boolean
  error: string | null
}

/** Current KYC status. The backend reports a status only; tier and limit data do not exist yet. */
export function useKycStatus(enabled = true): KycState {
  const [status, setStatus] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    async function load() {
      try {
        const response = await fetch("/api/merchants/kyc/submit", { method: "GET" })
        if (!response.ok) throw new Error("request failed")
        const parsed = kycSchema.safeParse(await response.json())
        if (!parsed.success) throw new Error("unexpected response")
        if (!cancelled) setStatus(parsed.data.kycStatus ?? null)
      } catch {
        if (!cancelled) setError("We couldn't check your verification status.")
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [enabled])

  return { status, isLoading, error }
}

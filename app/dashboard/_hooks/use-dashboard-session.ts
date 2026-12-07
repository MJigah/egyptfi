"use client"

import { useCallback, useEffect, useState } from "react"
import { useAccount } from "@starknet-react/core"
import { useSession, type MerchantSession } from "@/components/session/session-provider"

export type { MerchantSession }

export type SessionStatus = "checking" | "ready" | "needs-wallet" | "wallet-mismatch"

export interface DashboardSession {
  status: SessionStatus
  merchant: MerchantSession | null
  walletAddress: string | null
  retry: () => void
}

/**
 * Wallet check for the dashboard. Who the merchant is, and whether their session is valid, is the
 * app-wide gate's job (components/session); by the time this runs a verified merchant exists.
 */
export function useDashboardSession(): DashboardSession {
  const { merchant } = useSession()
  const { address, status: walletStatus } = useAccount()
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState(false)

  const walletSettling = walletStatus === "connecting" || walletStatus === "reconnecting"

  useEffect(() => {
    if (!walletSettling) setSettled(true)
  }, [walletSettling, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  let status: SessionStatus = "checking"
  if (merchant && settled && !walletSettling) {
    if (!address) status = "needs-wallet"
    else if (merchant.walletAddress.toLowerCase() !== address.toLowerCase()) status = "wallet-mismatch"
    else status = "ready"
  }

  return { status, merchant, walletAddress: address ?? null, retry }
}

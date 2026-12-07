import {
  Bell,
  ChartLine,
  Code,
  HandCoins,
  LayoutGrid,
  Lock,
  Settings,
  Shield,
  Wallet,
  type LucideIcon,
} from "lucide-react"

export type NavGroup = "home" | "money" | "manage" | "account"

export interface NavItem {
  key: string
  label: string
  href: string
  icon: LucideIcon
  group: NavGroup
  /** Desktop sidebar pins this item to the bottom, as in the Figma frame. */
  pinned?: boolean
  /** Mobile-only: on desktop the top bar bell covers it. */
  mobileOnly?: boolean
}

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  home: "Home",
  money: "Money",
  manage: "Manage",
  account: "Account",
}

/*
 * Sections not yet rebuilt from Figma open their current screens inside the new shell
 * through /dashboard/legacy?tab=... Each rebuild phase swaps its href to the real route.
 */
export const NAV_ITEMS: NavItem[] = [
  { key: "overview", label: "Overview", href: "/dashboard", icon: LayoutGrid, group: "home" },
  { key: "payment", label: "Payment", href: "/dashboard/payments", icon: Wallet, group: "money" },
  { key: "settlement", label: "Settlement", href: "/dashboard/legacy?tab=settlement", icon: HandCoins, group: "money" },
  { key: "treasury", label: "Treasury", href: "/dashboard/treasury", icon: Lock, group: "money" },
  { key: "analytics", label: "Analytics", href: "/dashboard/analytics", icon: ChartLine, group: "manage" },
  { key: "integration", label: "Integration", href: "/dashboard/legacy?tab=developer", icon: Code, group: "manage" },
  { key: "verification", label: "Verification", href: "/dashboard/legacy?tab=verification", icon: Shield, group: "account" },
  { key: "notification", label: "Notification", href: "/dashboard/notifications", icon: Bell, group: "account", mobileOnly: true },
  { key: "settings", label: "Setting", href: "/dashboard/legacy?tab=settings", icon: Settings, group: "account", pinned: true },
]

/** True when `item` is the current screen. Handles both real routes and the temporary legacy tabs. */
export function isNavItemActive(item: NavItem, pathname: string, tab: string | null): boolean {
  const [path, query] = item.href.split("?")
  if (query) {
    const wanted = new URLSearchParams(query).get("tab")
    return pathname === path && tab === wanted
  }
  if (path === "/dashboard") return pathname === path
  return pathname === path || pathname.startsWith(`${path}/`)
}

export const SIGN_IN_ROUTE = "/login"
export const WALLET_LOGIN_ROUTE = "/login/wallet"
export const DASHBOARD_ROUTE = "/dashboard"

/**
 * Where Clerk sends someone once email or Apple/Google sign-in finishes. The wallet step comes
 * next because it creates the merchant session; it forwards to the dashboard when one exists.
 */
export const AUTH_REDIRECT = WALLET_LOGIN_ROUTE
export const SSO_CALLBACK = "/sso-callback"

/** Routes that need a verified merchant session. Everything else (landing, customer pages) stays public. */
const GATED_PREFIXES = ["/dashboard", "/kyc"]

/** Routes that run the sign-in flow itself, so an in-progress Clerk session must be left alone there. */
const AUTH_FLOW_PREFIXES = ["/login", "/signup", SSO_CALLBACK]

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export function isGatedPath(pathname: string | null | undefined): boolean {
  return !!pathname && matchesPrefix(pathname, GATED_PREFIXES)
}

export function isAuthFlowPath(pathname: string | null | undefined): boolean {
  return !!pathname && matchesPrefix(pathname, AUTH_FLOW_PREFIXES)
}

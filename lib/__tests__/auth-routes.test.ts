import { isAuthFlowPath, isGatedPath } from "../auth-routes"

describe("isGatedPath", () => {
  it.each(["/dashboard", "/dashboard/payments/new", "/kyc"])("gates %s", (path) => {
    expect(isGatedPath(path)).toBe(true)
  })

  it.each(["/", "/pay", "/confirm", "/invoice/abc", "/docs", "/pricing", "/login", "/dashboards", "/kycx"])(
    "leaves %s public",
    (path) => {
      expect(isGatedPath(path)).toBe(false)
    },
  )

  it("tolerates a missing pathname", () => {
    expect(isGatedPath(null)).toBe(false)
    expect(isGatedPath(undefined)).toBe(false)
  })
})

describe("isAuthFlowPath", () => {
  it.each(["/login", "/login/wallet", "/signup", "/sso-callback"])("treats %s as part of sign-in", (path) => {
    expect(isAuthFlowPath(path)).toBe(true)
  })

  it.each(["/", "/dashboard", "/loginx"])("does not treat %s as sign-in", (path) => {
    expect(isAuthFlowPath(path)).toBe(false)
  })
})

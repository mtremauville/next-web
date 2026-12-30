import { beforeEach, describe, expect, it, vi } from "vitest"
import { deleteAccount, getToken, getUser } from "./auth"

describe("deleteAccount", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    localStorage.setItem("next.token", "Bearer abc")
    localStorage.setItem("next.user", JSON.stringify({ id: 1, email: "me@example.com" }))
  })

  it("calls DELETE /account with the badge", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }))

    await deleteAccount()

    const [url, options] = spy.mock.calls[0]
    expect(String(url).endsWith("/account")).toBe(true)
    expect(options?.method).toBe("DELETE")
    expect((options?.headers as Record<string, string>).Authorization).toBe("Bearer abc")
  })

  it("forgets the badge and the user once the account is deleted", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }))

    await deleteAccount()

    expect(getToken()).toBeNull()
    expect(getUser()).toBeNull()
  })

  it("keeps the session and fails when the API refuses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 500 }))

    await expect(deleteAccount()).rejects.toThrow()

    expect(getToken()).toBe("Bearer abc")
    expect(getUser()).toEqual({ id: 1, email: "me@example.com" })
  })
})

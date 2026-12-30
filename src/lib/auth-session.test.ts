import { beforeEach, describe, expect, it, vi } from "vitest"
import { getUser, login, logout } from "./auth"

function reply(body: unknown, status: number, token?: string) {
  const headers = new Headers({ "Content-Type": "application/json" })
  if (token) headers.set("Authorization", token)
  return new Response(JSON.stringify(body), { status, headers })
}

describe("auth session", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("has no user before any login", () => {
    expect(getUser()).toBeNull()
  })

  it("remembers the user after a login", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      reply({ user: { id: 1, email: "me@example.com" } }, 200, "Bearer abc"),
    )

    await login("me@example.com", "password123")

    expect(getUser()).toEqual({ id: 1, email: "me@example.com" })
  })

  it("forgets the user after a logout", async () => {
    localStorage.setItem("next.user", JSON.stringify({ id: 1, email: "me@example.com" }))
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }))

    await logout()

    expect(getUser()).toBeNull()
  })

  it("ignores a broken stored user", () => {
    localStorage.setItem("next.user", "{oops")

    expect(getUser()).toBeNull()
  })
})

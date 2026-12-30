import { beforeEach, describe, expect, it, vi } from "vitest"
import { getToken, login, logout, signup } from "./auth"

function reply(body: unknown, status: number, token?: string) {
  const headers = new Headers({ "Content-Type": "application/json" })
  if (token) headers.set("Authorization", token)
  return new Response(JSON.stringify(body), { status, headers })
}

const credentials = { email: "me@example.com", password: "password123" }

describe("auth", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("logs in, returns the user and keeps the token", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(reply({ user: { id: 1, email: "me@example.com" } }, 200, "Bearer abc"))

    const user = await login(credentials.email, credentials.password)

    expect(user).toEqual({ id: 1, email: "me@example.com" })
    expect(getToken()).toBe("Bearer abc")
    const [url, options] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/login")
    expect(options?.method).toBe("POST")
    expect(JSON.parse(String(options?.body))).toEqual({ user: credentials })
  })

  it("signs up and keeps the token", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(reply({ user: { id: 2, email: "me@example.com" } }, 201, "Bearer def"))

    const user = await signup(credentials.email, credentials.password)

    expect(user.id).toBe(2)
    expect(getToken()).toBe("Bearer def")
    expect(String(fetchMock.mock.calls[0][0])).toContain("/signup")
  })

  it("throws the api message when the login fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(reply({ error: "Invalid Email or password." }, 401))

    await expect(login("me@example.com", "wrong")).rejects.toThrow("Invalid Email or password.")
    expect(getToken()).toBeNull()
  })

  it("throws the validation errors when the signup fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(reply({ errors: ["Email can't be blank"] }, 422))

    await expect(signup("", "password123")).rejects.toThrow("Email can't be blank")
  })

  it("logs out and forgets the token", async () => {
    localStorage.setItem("next.token", "Bearer abc")
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }))

    await logout()

    const [url, options] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/logout")
    expect(options?.method).toBe("DELETE")
    expect(new Headers(options?.headers).get("Authorization")).toBe("Bearer abc")
    expect(getToken()).toBeNull()
  })
})

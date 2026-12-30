import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useAuth } from "@/hooks/useAuth"
import { getUser, logout } from "@/lib/auth"
import { AuthProvider } from "./AuthProvider"

vi.mock("@/lib/auth", () => ({
  getUser: vi.fn(),
  login: vi.fn(),
  signup: vi.fn(),
  logout: vi.fn(),
}))

const account = { id: 1, email: "me@example.com" }

function Consumer() {
  const { user, openAuth, signOut } = useAuth()

  return (
    <div>
      <p>{user ? user.email : "visiteur"}</p>
      <button onClick={openAuth}>ouvrir</button>
      <button onClick={signOut}>sortir</button>
    </div>
  )
}

function setup() {
  render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>,
  )
  return userEvent.setup()
}

describe("AuthProvider", () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("starts as a visitor", () => {
    vi.mocked(getUser).mockReturnValue(null)
    setup()

    expect(screen.getByText("visiteur")).toBeInTheDocument()
  })

  it("restores the stored user", () => {
    vi.mocked(getUser).mockReturnValue(account)
    setup()

    expect(screen.getByText("me@example.com")).toBeInTheDocument()
  })

  it("opens the modal on demand", async () => {
    vi.mocked(getUser).mockReturnValue(null)
    const user = setup()

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "ouvrir" }))

    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("signs out", async () => {
    vi.mocked(getUser).mockReturnValue(account)
    vi.mocked(logout).mockResolvedValue(undefined)
    const user = setup()

    await user.click(screen.getByRole("button", { name: "sortir" }))

    expect(await screen.findByText("visiteur")).toBeInTheDocument()
    expect(logout).toHaveBeenCalled()
  })
})

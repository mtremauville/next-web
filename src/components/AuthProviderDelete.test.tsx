import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useAuth } from "@/hooks/useAuth"
import { deleteAccount, getUser } from "@/lib/auth"
import { AuthProvider } from "./AuthProvider"

vi.mock("@/lib/auth", () => ({
  getUser: vi.fn(),
  login: vi.fn(),
  signup: vi.fn(),
  logout: vi.fn(),
  deleteAccount: vi.fn(),
}))

const account = { id: 1, email: "me@example.com" }

function Consumer() {
  const { user, openDeleteAccount } = useAuth()

  return (
    <div>
      <p>{user ? user.email : "visiteur"}</p>
      <button onClick={openDeleteAccount}>supprimer</button>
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

describe("AuthProvider account deletion", () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getUser).mockReturnValue(account)
  })

  it("asks for a confirmation and keeps the user until it is given", async () => {
    const actor = setup()

    await actor.click(screen.getByRole("button", { name: "supprimer" }))

    expect(screen.getByText("Supprimer mon compte ?")).toBeInTheDocument()
    expect(deleteAccount).not.toHaveBeenCalled()
    expect(screen.getByText("me@example.com")).toBeInTheDocument()
  })

  it("forgets the user once the deletion is confirmed", async () => {
    vi.mocked(deleteAccount).mockResolvedValue(undefined)
    const actor = setup()

    await actor.click(screen.getByRole("button", { name: "supprimer" }))
    await actor.click(screen.getByRole("button", { name: "Supprimer définitivement" }))

    expect(deleteAccount).toHaveBeenCalledTimes(1)
    expect(await screen.findByText("visiteur")).toBeInTheDocument()
  })
})

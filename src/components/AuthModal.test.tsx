import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { login, signup } from "@/lib/auth"
import { AuthModal } from "./AuthModal"

vi.mock("@/lib/auth", () => ({ login: vi.fn(), signup: vi.fn() }))

const account = { id: 1, email: "me@example.com" }

function setup() {
  const onAuthenticated = vi.fn()
  const onOpenChange = vi.fn()
  render(<AuthModal open onOpenChange={onOpenChange} onAuthenticated={onAuthenticated} />)
  return { onAuthenticated, onOpenChange, user: userEvent.setup() }
}

describe("AuthModal", () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("logs in and closes", async () => {
    vi.mocked(login).mockResolvedValue(account)
    const { onAuthenticated, onOpenChange, user } = setup()

    await user.type(screen.getByLabelText("Email"), "me@example.com")
    await user.type(screen.getByLabelText("Mot de passe"), "password123")
    await user.click(screen.getByRole("button", { name: "Se connecter" }))

    expect(login).toHaveBeenCalledWith("me@example.com", "password123")
    expect(onAuthenticated).toHaveBeenCalledWith(account)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("signs up from the second tab", async () => {
    vi.mocked(signup).mockResolvedValue(account)
    const { onAuthenticated, user } = setup()

    await user.click(screen.getByRole("tab", { name: "Inscription" }))
    await user.type(screen.getByLabelText("Email"), "me@example.com")
    await user.type(screen.getByLabelText("Mot de passe"), "password123")
    await user.click(screen.getByRole("button", { name: "Créer mon compte" }))

    expect(signup).toHaveBeenCalledWith("me@example.com", "password123")
    expect(onAuthenticated).toHaveBeenCalledWith(account)
  })

  it("shows the api error and stays open", async () => {
    vi.mocked(login).mockRejectedValue(new Error("Invalid Email or password."))
    const { onAuthenticated, onOpenChange, user } = setup()

    await user.type(screen.getByLabelText("Email"), "me@example.com")
    await user.type(screen.getByLabelText("Mot de passe"), "wrong")
    await user.click(screen.getByRole("button", { name: "Se connecter" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid Email or password.")
    expect(onAuthenticated).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })
})

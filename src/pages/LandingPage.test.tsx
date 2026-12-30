import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { AuthContext } from "@/hooks/useAuth"
import type { AuthContextValue } from "@/hooks/useAuth"
import LandingPage from "./LandingPage"

function setup(overrides: Partial<AuthContextValue> = {}) {
  const context: AuthContextValue = {
    user: null,
    openAuth: vi.fn(),
    signOut: vi.fn().mockResolvedValue(undefined),
    openDeleteAccount: vi.fn(),
    ...overrides,
  }

  render(
    <AuthContext.Provider value={context}>
      <LandingPage />
    </AuthContext.Provider>,
  )

  return { context, actor: userEvent.setup() }
}

describe("LandingPage", () => {
  afterEach(() => {
    cleanup()
  })

  it("offers a visitor to sign in", async () => {
    const { context, actor } = setup()

    await actor.click(screen.getByRole("button", { name: "Se connecter" }))

    expect(context.openAuth).toHaveBeenCalled()
    expect(screen.queryByRole("button", { name: "Se déconnecter" })).not.toBeInTheDocument()
  })

  it("greets a signed in user and lets them sign out", async () => {
    const { context, actor } = setup({ user: { id: 1, email: "me@example.com" } })

    expect(screen.getByText("me@example.com")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Se connecter" })).not.toBeInTheDocument()

    await actor.click(screen.getByRole("button", { name: "Se déconnecter" }))

    expect(context.signOut).toHaveBeenCalled()
  })

  it("lets a signed in user open the account deletion", async () => {
    const { context, actor } = setup({ user: { id: 1, email: "me@example.com" } })

    await actor.click(screen.getByRole("button", { name: "Supprimer mon compte" }))

    expect(context.openDeleteAccount).toHaveBeenCalled()
  })

  it("does not offer the account deletion to a visitor", () => {
    setup()

    expect(screen.queryByRole("button", { name: "Supprimer mon compte" })).not.toBeInTheDocument()
  })
})

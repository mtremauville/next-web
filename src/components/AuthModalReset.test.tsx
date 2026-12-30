import { useState } from "react"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { AuthModal } from "./AuthModal"

function Harness() {
  const [open, setOpen] = useState(true)

  return (
    <>
      <button onClick={() => setOpen(true)}>ouvrir</button>
      <AuthModal open={open} onOpenChange={setOpen} onAuthenticated={vi.fn()} />
    </>
  )
}

describe("AuthModal reset", () => {
  afterEach(() => {
    cleanup()
  })

  it("forgets what was typed once it is closed", async () => {
    const actor = userEvent.setup()
    render(<Harness />)

    await actor.type(screen.getByLabelText("Email"), "me@example.com")
    await actor.type(screen.getByLabelText("Mot de passe"), "password123")
    await actor.keyboard("{Escape}")
    await actor.click(screen.getByRole("button", { name: "ouvrir" }))

    expect(screen.getByLabelText("Email")).toHaveValue("")
    expect(screen.getByLabelText("Mot de passe")).toHaveValue("")
  })

  it("goes back to the login tab once it is closed", async () => {
    const actor = userEvent.setup()
    render(<Harness />)

    await actor.click(screen.getByRole("tab", { name: "Inscription" }))
    await actor.keyboard("{Escape}")
    await actor.click(screen.getByRole("button", { name: "ouvrir" }))

    expect(screen.getByRole("tab", { name: "Connexion" })).toHaveAttribute("aria-selected", "true")
  })
})

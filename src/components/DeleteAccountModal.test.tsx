import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { deleteAccount } from "@/lib/auth"
import { DeleteAccountModal } from "./DeleteAccountModal"

vi.mock("@/lib/auth", () => ({ deleteAccount: vi.fn() }))

function setup() {
  const onOpenChange = vi.fn()
  const onDeleted = vi.fn()
  render(<DeleteAccountModal open onOpenChange={onOpenChange} onDeleted={onDeleted} />)
  return { onOpenChange, onDeleted }
}

describe("DeleteAccountModal", () => {
  beforeEach(() => {
    vi.mocked(deleteAccount).mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it("asks for a confirmation with two buttons", () => {
    setup()

    expect(screen.getByText("Supprimer mon compte ?")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Annuler" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Supprimer définitivement" })).toBeInTheDocument()
  })

  it("closes without deleting when the user cancels", async () => {
    const { onOpenChange, onDeleted } = setup()

    await userEvent.click(screen.getByRole("button", { name: "Annuler" }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(deleteAccount).not.toHaveBeenCalled()
    expect(onDeleted).not.toHaveBeenCalled()
  })

  it("deletes the account, tells the page and closes when the user confirms", async () => {
    vi.mocked(deleteAccount).mockResolvedValue(undefined)
    const { onOpenChange, onDeleted } = setup()

    await userEvent.click(screen.getByRole("button", { name: "Supprimer définitivement" }))

    expect(deleteAccount).toHaveBeenCalledTimes(1)
    expect(onDeleted).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("shows the error and keeps the page untouched when the deletion fails", async () => {
    vi.mocked(deleteAccount).mockRejectedValue(new Error("Boom"))
    const { onDeleted } = setup()

    await userEvent.click(screen.getByRole("button", { name: "Supprimer définitivement" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Boom")
    expect(onDeleted).not.toHaveBeenCalled()
  })
})

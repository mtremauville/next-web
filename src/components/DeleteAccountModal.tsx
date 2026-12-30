import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { deleteAccount } from "@/lib/auth"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}

export function DeleteAccountModal({ open, onOpenChange, onDeleted }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setError(null)
    setPending(true)

    try {
      await deleteAccount()
      onDeleted()
      onOpenChange(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Une erreur est survenue")
    } finally {
      setPending(false)
    }
  }

  function handleOpenChange(value: boolean) {
    if (!value) setError(null)
    onOpenChange(value)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-[20px] p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Supprimer mon compte ?</DialogTitle>
          <DialogDescription>
            Ton compte et toutes tes données seront supprimés définitivement. Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={() => handleOpenChange(false)}>
            Annuler
          </Button>
          <Button type="button" variant="destructive" className="h-10 rounded-xl font-semibold" disabled={pending} onClick={handleDelete}>
            Supprimer définitivement
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

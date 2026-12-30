import { useState } from "react"
import type { FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { login, signup } from "@/lib/auth"
import type { User } from "@/lib/auth"

type Mode = "login" | "signup"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAuthenticated: (user: User) => void
}

export function AuthModal({ open, onOpenChange, onAuthenticated }: Props) {
  const [mode, setMode] = useState<Mode>("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    try {
      const authenticate = mode === "login" ? login : signup
      const user = await authenticate(email, password)
      onAuthenticated(user)
      handleOpenChange(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Une erreur est survenue")
    } finally {
      setPending(false)
    }
  }

  function handleModeChange(value: string) {
    setMode(value as Mode)
    setError(null)
  }

  function handleOpenChange(value: boolean) {
    if (!value) {
      setMode("login")
      setEmail("")
      setPassword("")
      setError(null)
    }
    onOpenChange(value)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-[20px] p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Bienvenue sur Next</DialogTitle>
          <DialogDescription>Connecte-toi ou crée un compte pour garder ta liste.</DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={handleModeChange}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Connexion</TabsTrigger>
            <TabsTrigger value="signup">Inscription</TabsTrigger>
          </TabsList>
        </Tabs>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              className="h-10 rounded-xl"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="auth-password">Mot de passe</Label>
            <Input
              id="auth-password"
              className="h-10 rounded-xl"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={pending} className="h-10 w-full rounded-xl font-semibold shadow-[0_4px_20px_rgba(255,176,0,0.18)]">
            {mode === "login" ? "Se connecter" : "Créer mon compte"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

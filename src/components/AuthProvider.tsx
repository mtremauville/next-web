import { useState } from "react"
import type { ReactNode } from "react"
import { AuthContext } from "@/hooks/useAuth"
import { getUser, logout } from "@/lib/auth"
import type { User } from "@/lib/auth"
import { AuthModal } from "./AuthModal"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getUser())
  const [open, setOpen] = useState(false)

  async function signOut() {
    try {
      await logout()
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ user, openAuth: () => setOpen(true), signOut }}>
      {children}
      <AuthModal open={open} onOpenChange={setOpen} onAuthenticated={setUser} />
    </AuthContext.Provider>
  )
}

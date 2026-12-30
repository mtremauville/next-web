import { createContext, useContext } from "react"
import type { User } from "@/lib/auth"

export type AuthContextValue = {
  user: User | null
  openAuth: () => void
  openDeleteAccount: () => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used inside an AuthProvider")
  return value
}

import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"

export default function LandingPage() {
  const { user, openAuth, openDeleteAccount, signOut } = useAuth()

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-4xl font-bold">Next</h1>
      {user ? (
        <>
          <p>{user.email}</p>
          <Button variant="outline" onClick={signOut}>
            Se déconnecter
          </Button>
          <Button variant="destructive" onClick={openDeleteAccount}>
            Supprimer mon compte
          </Button>
        </>
      ) : (
        <Button onClick={openAuth}>Se connecter</Button>
      )}
    </main>
  )
}

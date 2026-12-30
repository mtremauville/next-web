const API_URL = import.meta.env.VITE_API_URL ?? ""
const TOKEN_KEY = "next.token"

export type User = { id: number, email: string }

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

function request(path: string, method: string, body?: unknown) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  }
  const token = getToken()
  if (token) headers.Authorization = token

  return fetch(API_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
}

async function errorMessage(response: Response): Promise<string> {
  const data = await response.json().catch(() => null)
  if (data?.errors?.length) return data.errors.join(", ")
  return data?.error ?? "Something went wrong"
}

async function authenticate(path: string, email: string, password: string): Promise<User> {
  const response = await request(path, "POST", { user: { email, password } })
  if (!response.ok) throw new Error(await errorMessage(response))

  const token = response.headers.get("Authorization")
  if (token) localStorage.setItem(TOKEN_KEY, token)

  const data = await response.json()
  return data.user
}

export function login(email: string, password: string): Promise<User> {
  return authenticate("/login", email, password)
}

export function signup(email: string, password: string): Promise<User> {
  return authenticate("/signup", email, password)
}

export async function logout(): Promise<void> {
  try {
    await request("/logout", "DELETE")
  } finally {
    localStorage.removeItem(TOKEN_KEY)
  }
}

const API_URL = import.meta.env.VITE_API_URL ?? ""
const TOKEN_KEY = "next.token"
const USER_KEY = "next.user"

export type User = { id: number, email: string }

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser(): User | null {
  try {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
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
  localStorage.setItem(USER_KEY, JSON.stringify(data.user))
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
    localStorage.removeItem(USER_KEY)
  }
}

export async function deleteAccount(): Promise<void> {
  const response = await request("/account", "DELETE")
  if (!response.ok) throw new Error(await errorMessage(response))

  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

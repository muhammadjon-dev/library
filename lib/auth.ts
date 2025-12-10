import { getSql } from "@/lib/db"

export async function verifyAdminCredentials(email: string, password: string): Promise<boolean> {
  try {
    const sql = getSql()
    const result = await sql`SELECT password_hash FROM auth_settings WHERE email = ${email} LIMIT 1`

    if (result.length === 0) return false

    // Simple comparison - in production, use bcrypt for hashing
    return password === result[0].password_hash
  } catch (error) {
    console.error("Error verifying credentials:", error)
    return false
  }
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("library_auth_token")
}

export function setAuthToken(email: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("library_auth_token", email)
  }
}

export function clearAuthToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("library_auth_token")
  }
}

export function getAuthEmail(): string | null {
  return getAuthToken()
}

import { type NextRequest, NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { getAuthToken } from "@/lib/auth"

export async function PUT(request: NextRequest) {
  try {
    const email = getAuthToken()
    if (!email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { oldPassword, newEmail, newPassword } = await request.json()
    const sql = getSql()

    // Verify old password
    const result = await sql`SELECT password_hash FROM auth_settings WHERE email = ${email} LIMIT 1`
    if (result.length === 0 || result[0].password_hash !== oldPassword) {
      return NextResponse.json({ error: "Hozirgi parol noto'g'ri" }, { status: 401 })
    }

    // Update email and/or password
    if (newEmail && newEmail !== email) {
      await sql`UPDATE auth_settings SET email = ${newEmail} WHERE email = ${email}`
    }

    if (newPassword) {
      await sql`UPDATE auth_settings SET password_hash = ${newPassword} WHERE email = ${newEmail || email}`
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating auth:", error)
    return NextResponse.json({ error: "Yangilashda xato" }, { status: 500 })
  }
}

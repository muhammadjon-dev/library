import { verifyAdminCredentials } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email va parol zarur" }, { status: 400 })
    }

    const isValid = await verifyAdminCredentials(email, password)

    if (!isValid) {
      return NextResponse.json({ error: "Email yoki parol noto'g'ri" }, { status: 401 })
    }

    return NextResponse.json({ token: email, message: "Muvaffaqiyatli kirish" }, { status: 200 })
  } catch (error) {
    console.error("Error logging in:", error)
    return NextResponse.json({ error: "Kirish noto'g'ri ketdi" }, { status: 500 })
  }
}

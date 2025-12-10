import { getGenres } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const genres = await getGenres()
    return NextResponse.json(genres)
  } catch (error) {
    console.error("Error fetching genres:", error)
    return NextResponse.json({ error: "Failed to fetch genres" }, { status: 500 })
  }
}

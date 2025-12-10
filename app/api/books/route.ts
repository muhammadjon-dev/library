import { getBooks, addBook } from "@/lib/db"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search") || undefined
    const status = searchParams.get("status") || undefined
    const genre = searchParams.get("genre") || undefined

    const books = await getBooks(search || undefined, status || undefined, genre || undefined)

    return NextResponse.json(books)
  } catch (error) {
    console.error("Error fetching books:", error)
    return NextResponse.json({ error: "Failed to fetch books" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, author, isbn, genre, description, pages, published_year, cover_image_url } = body

    const newBook = await addBook({
      title,
      author,
      isbn,
      genre,
      description,
      pages,
      published_year,
      cover_image_url,
    })

    return NextResponse.json(newBook, { status: 201 })
  } catch (error) {
    console.error("Error creating book:", error)
    return NextResponse.json({ error: "Failed to create book" }, { status: 500 })
  }
}

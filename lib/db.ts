import { neon } from "@neondatabase/serverless"

let sqlClient: ReturnType<typeof neon> | null = null

export function getSql() {
  if (!sqlClient) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set")
    }
    sqlClient = neon(process.env.DATABASE_URL)
  }
  return sqlClient
}

export async function initializeDatabase() {
  try {
    const sql = getSql()
    await sql`
      CREATE TABLE IF NOT EXISTS books (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author VARCHAR(255) NOT NULL,
        isbn VARCHAR(20) UNIQUE,
        genre VARCHAR(100),
        description TEXT,
        pages INTEGER,
        published_year INTEGER,
        cover_image_url VARCHAR(500),
        reading_status VARCHAR(50) DEFAULT 'o\'qilmagan',
        rating INTEGER,
        notes TEXT,
        date_started DATE,
        date_completed DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    await sql`
      CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
      CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
      CREATE INDEX IF NOT EXISTS idx_books_genre ON books(genre);
      CREATE INDEX IF NOT EXISTS idx_books_status ON books(reading_status);
    `
  } catch (error) {
    console.error("Database initialization error:", error)
  }
}

export interface Book {
  id: number
  title: string
  author: string
  isbn?: string
  genre?: string
  description?: string
  pages?: number
  published_year?: number
  cover_image_url?: string
  reading_status: "o'qilmagan" | "mutolaada" | "o'qilgan"
  rating?: number
  notes?: string
  date_started?: string
  date_completed?: string
  created_at: string
  updated_at: string
}

export async function getBooks(search?: string, status?: string, genre?: string): Promise<Book[]> {
  const sql = getSql()
  if (search && status && genre) {
    return sql`SELECT * FROM books WHERE (title ILIKE ${`%${search}%`} OR author ILIKE ${`%${search}%`}) AND reading_status = ${status} AND genre = ${genre} ORDER BY created_at DESC`
  } else if (search && status) {
    return sql`SELECT * FROM books WHERE (title ILIKE ${`%${search}%`} OR author ILIKE ${`%${search}%`}) AND reading_status = ${status} ORDER BY created_at DESC`
  } else if (search && genre) {
    return sql`SELECT * FROM books WHERE (title ILIKE ${`%${search}%`} OR author ILIKE ${`%${search}%`}) AND genre = ${genre} ORDER BY created_at DESC`
  } else if (status && genre) {
    return sql`SELECT * FROM books WHERE reading_status = ${status} AND genre = ${genre} ORDER BY created_at DESC`
  } else if (search) {
    return sql`SELECT * FROM books WHERE title ILIKE ${`%${search}%`} OR author ILIKE ${`%${search}%`} ORDER BY created_at DESC`
  } else if (status) {
    return sql`SELECT * FROM books WHERE reading_status = ${status} ORDER BY created_at DESC`
  } else if (genre) {
    return sql`SELECT * FROM books WHERE genre = ${genre} ORDER BY created_at DESC`
  } else {
    return sql`SELECT * FROM books ORDER BY created_at DESC`
  }
}

export async function getBookById(id: number): Promise<Book | null> {
  const sql = getSql()
  const result = await sql`SELECT * FROM books WHERE id = ${id}`
  return result[0] || null
}

export async function addBook(book: Partial<Book>): Promise<Book> {
  const sql = getSql()
  const {
    title,
    author,
    isbn,
    genre,
    description,
    pages,
    published_year,
    cover_image_url,
    reading_status = "o'qilmagan",
    rating,
    notes,
  } = book

  const result = await sql`
    INSERT INTO books (title, author, isbn, genre, description, pages, published_year, cover_image_url, reading_status, rating, notes)
    VALUES (${title}, ${author}, ${isbn || null}, ${genre || null}, ${description || null}, ${pages || null}, ${published_year || null}, ${cover_image_url || null}, ${reading_status}, ${rating || null}, ${notes || null})
    RETURNING *
  `

  return result[0]
}

export async function updateBook(id: number, updates: Partial<Book>): Promise<Book> {
  const sql = getSql()
  const setClauses: string[] = []
  const values: any[] = [id]
  let paramIndex = 2

  Object.entries(updates).forEach(([key, value]) => {
    if (key !== "id" && key !== "created_at" && key !== "updated_at") {
      setClauses.push(`${key} = $${paramIndex}`)
      values.push(value)
      paramIndex++
    }
  })

  if (setClauses.length === 0) {
    const result = await sql`SELECT * FROM books WHERE id = ${id}`
    return result[0]
  }

  const query = `UPDATE books SET ${setClauses.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`
  const result = await sql.query(query, values)

  return result[0]
}

export async function deleteBook(id: number): Promise<void> {
  const sql = getSql()
  await sql`DELETE FROM books WHERE id = ${id}`
}

export async function getStats() {
  const sql = getSql()
  const result = await sql`
    SELECT
      COUNT(*) as total_books,
      SUM(CASE WHEN reading_status = 'o''qilgan' THEN 1 ELSE 0 END) as completed_books,
      SUM(CASE WHEN reading_status = 'mutolaada' THEN 1 ELSE 0 END) as reading_books,
      SUM(CASE WHEN reading_status = 'o''qilmagan' THEN 1 ELSE 0 END) as to_read_books,
      AVG(CAST(rating AS FLOAT)) as avg_rating,
      SUM(pages) as total_pages
    FROM books
  `

  return result[0]
}

export async function getGenres(): Promise<string[]> {
  const sql = getSql()
  const result = await sql`SELECT DISTINCT genre FROM books WHERE genre IS NOT NULL ORDER BY genre`
  return result.map((row: any) => row.genre)
}

"use client"

import type React from "react"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { BookForm } from "@/components/book-form"
import { BookDetails } from "@/components/book-details"
import { LibraryStats } from "@/components/library-stats"
import { Plus, Search, Edit2, LogOut, Settings } from "lucide-react"
import { getAuthToken, clearAuthToken } from "@/lib/auth"

interface Book {
  id: number
  title: string
  author: string
  genre?: string
  cover_image_url?: string
  reading_status: string
  rating?: number
}

export default function Home() {
  const [books, setBooks] = useState<Book[]>([])
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [genreFilter, setGenreFilter] = useState("all")
  const [ratingFilter, setRatingFilter] = useState("all")
  const [genres, setGenres] = useState<string[]>([])
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const token = getAuthToken()
    setIsAuthenticated(!!token)
  }, [router])

  const fetchBooks = useCallback(async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (searchQuery) params.append("search", searchQuery)
      if (statusFilter !== "all") params.append("status", statusFilter)
      if (genreFilter !== "all") params.append("genre", genreFilter)

      const response = await fetch(`/api/books?${params}`)
      const data = await response.json()

      let filtered = data
      if (ratingFilter !== "all") {
        const minRating = Number.parseInt(ratingFilter)
        filtered = data.filter((book: Book) => book.rating && book.rating >= minRating)
      }

      setBooks(data)
      setFilteredBooks(filtered)
    } catch (error) {
      console.error("Error fetching books:", error)
    } finally {
      setIsLoading(false)
    }
  }, [searchQuery, statusFilter, genreFilter, ratingFilter])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await fetch("/api/books/genres")
        const data = await response.json()
        setGenres(data)
      } catch (error) {
        console.error("Error fetching genres:", error)
      }
    }
    fetchGenres()
  }, [])

  const handleAddBook = async () => {
    setIsAddDialogOpen(false)
    await fetchBooks()
  }

  const handleBookSelect = (book: Book) => {
    setSelectedBook(book)
    setIsDetailsDialogOpen(true)
  }

  const handleEditBook = (e: React.MouseEvent, book: Book) => {
    e.stopPropagation()
    if (!isAuthenticated) {
      router.push("/myadmin")
      return
    }
    setEditingBook(book)
    setIsEditDialogOpen(true)
  }

  const handleLogout = () => {
    clearAuthToken()
    setIsAuthenticated(false)
    router.push("/myadmin")
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "to-read":
        return "O'qilmagan"
      case "reading":
        return "Mutolaada"
      case "completed":
        return "O'qilgan"
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "reading":
        return "bg-blue-100 text-blue-800"
      case "to-read":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Mening Kutubxonam</h1>
              <p className="text-muted-foreground mt-1">Shaxsiy kitob to'plamingizni boshqarish va kuzatish</p>
            </div>
            <div className="flex gap-2">
              {isAuthenticated && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push("/myadmin/settings")}
                    className="gap-2 bg-transparent"
                  >
                    <Settings className="w-4 h-4" />
                    Sozlamalar
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2 bg-transparent">
                    <LogOut className="w-4 h-4" />
                    Chiqish
                  </Button>
                </>
              )}
              {isAuthenticated && (
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="w-4 h-4" />
                      Kitob qo'shish
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Yangi kitob qo'shish</DialogTitle>
                      <DialogDescription>Shaxsiy kutubxonangizga kitob qo'shing</DialogDescription>
                    </DialogHeader>
                    <BookForm
                      onSuccess={() => {
                        setIsAddDialogOpen(false)
                        fetchBooks()
                      }}
                    />
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {/* Stats */}
          {isAuthenticated && <LibraryStats />}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="space-y-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Sarlavha yoki muallif bo'yicha qidiring..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Barcha holatlar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha holatlar</SelectItem>
                <SelectItem value="to-read">O'qilmagan</SelectItem>
                <SelectItem value="reading">Mutolaada</SelectItem>
                <SelectItem value="completed">O'qilgan</SelectItem>
              </SelectContent>
            </Select>

            <Select value={genreFilter} onValueChange={setGenreFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Barcha janrlar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha janrlar</SelectItem>
                {genres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={ratingFilter} onValueChange={setRatingFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Barcha reyitnglar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Barcha reyitnglar</SelectItem>
                <SelectItem value="5">⭐⭐⭐⭐⭐ 5</SelectItem>
                <SelectItem value="4">⭐⭐⭐⭐ 4+</SelectItem>
                <SelectItem value="3">⭐⭐⭐ 3+</SelectItem>
                <SelectItem value="2">⭐⭐ 2+</SelectItem>
                <SelectItem value="1">⭐ 1+</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Books Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Kutubxonangiz yuklanmoqda...</p>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Kitoblar topilmadi. Birinchi kitobingizni qo'shib boshlang!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => (
              <Card
                key={book.id}
                className="p-4 cursor-pointer hover:shadow-lg transition-shadow group relative"
                onClick={() => handleBookSelect(book)}
              >
                {isAuthenticated && (
                  <button
                    onClick={(e) => handleEditBook(e, book)}
                    className="absolute top-2 right-2 p-2 bg-primary text-primary-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Tahrirlash"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                <div className="flex gap-4">
                  {book.cover_image_url ? (
                    <img
                      src={book.cover_image_url || "/placeholder.svg"}
                      alt={book.title}
                      className="w-20 h-28 object-cover rounded"
                    />
                  ) : (
                    <div className="w-20 h-28 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
                      Muqova yo'q
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground line-clamp-2">{book.title}</h3>
                    <p className="text-sm text-muted-foreground">{book.author}</p>
                    {book.genre && <p className="text-xs text-muted-foreground mt-1">{book.genre}</p>}
                    <div className="flex gap-2 mt-3">
                      <Badge className={getStatusColor(book.reading_status)}>
                        {getStatusLabel(book.reading_status)}
                      </Badge>
                      {book.rating && <Badge variant="outline">⭐ {book.rating}</Badge>}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Book Details Dialog */}
      {selectedBook && (
        <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{selectedBook.title}</DialogTitle>
            </DialogHeader>
            <BookDetails
              bookId={selectedBook.id}
              isAuthenticated={isAuthenticated}
              onUpdate={() => {
                fetchBooks()
                setIsDetailsDialogOpen(false)
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      {editingBook && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Kitobni tahrirlash</DialogTitle>
              <DialogDescription>Kitob ma'lumotlarini yangilang</DialogDescription>
            </DialogHeader>
            <BookForm
              initialData={editingBook}
              bookId={editingBook.id}
              onSuccess={() => {
                setIsEditDialogOpen(false)
                setEditingBook(null)
                fetchBooks()
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

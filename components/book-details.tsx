"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Trash2 } from "lucide-react"

interface BookDetailsProps {
  bookId: number
  isAuthenticated?: boolean
  onUpdate?: () => void
}

interface Book {
  id: number
  title: string
  author: string
  genre?: string
  description?: string
  pages?: number
  published_year?: number
  reading_status: string
  rating?: number
  notes?: string
  date_started?: string
  date_completed?: string
}

export function BookDetails({ bookId, isAuthenticated = false, onUpdate }: BookDetailsProps) {
  const [book, setBook] = useState<Book | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editedData, setEditedData] = useState<Partial<Book>>({})

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await fetch(`/api/books/${bookId}`)
        const data = await response.json()
        setBook(data)
        setEditedData(data)
      } catch (error) {
        console.error("Error fetching book:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBook()
  }, [bookId])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editedData),
      })

      if (!response.ok) throw new Error("Failed to update book")

      const updatedBook = await response.json()
      setBook(updatedBook)
      setIsEditing(false)
      onUpdate?.()
    } catch (error) {
      console.error("Error saving book:", error)
      alert("Failed to save changes.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Kitobni o'chirishga ishonchingiz komilmi?")) return

    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete book")
      onUpdate?.()
    } catch (error) {
      console.error("Error deleting book:", error)
      alert("Kitobni o'chirib bo'lmadi.")
    }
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

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <Spinner />
      </div>
    )
  }

  if (!book) {
    return <div className="text-center text-muted-foreground">Kitob topilmadi</div>
  }

  return (
    <div className="space-y-4">
      {!isEditing ? (
        <>
          <div>
            <p className="text-sm text-muted-foreground">Muallif</p>
            <p className="font-medium">{book.author}</p>
          </div>

          {book.genre && (
            <div>
              <p className="text-sm text-muted-foreground">Janr</p>
              <p className="font-medium">{book.genre}</p>
            </div>
          )}

          {book.pages && (
            <div>
              <p className="text-sm text-muted-foreground">Bet soni</p>
              <p className="font-medium">{book.pages}</p>
            </div>
          )}

          <div>
            <p className="text-sm text-muted-foreground">Holati</p>
            <Badge className="mt-1">{getStatusLabel(book.reading_status)}</Badge>
          </div>

          {book.rating && (
            <div>
              <p className="text-sm text-muted-foreground">Reyting</p>
              <p className="font-medium">⭐ {book.rating} / 5</p>
            </div>
          )}

          {book.notes && (
            <div>
              <p className="text-sm text-muted-foreground">Eslatmalar</p>
              <p className="mt-1 text-sm">{book.notes}</p>
            </div>
          )}

          {book.description && (
            <div>
              <p className="text-sm text-muted-foreground">Tasnifi</p>
              <p className="mt-1 text-sm line-clamp-3">{book.description}</p>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            {isAuthenticated && (
              <>
                <Button onClick={() => setIsEditing(true)} className="flex-1">
                  Tahrirlash
                </Button>
                <Button variant="destructive" size="icon" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="space-y-2">
            <Label>Holati</Label>
            <Select
              value={editedData.reading_status}
              onValueChange={(v) => setEditedData((prev) => ({ ...prev, reading_status: v }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="to-read">O'qilmagan</SelectItem>
                <SelectItem value="reading">Mutolaada</SelectItem>
                <SelectItem value="completed">O'qilgan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Reyting (1-5)</Label>
            <Select
              value={String(editedData.rating || "")}
              onValueChange={(v) => setEditedData((prev) => ({ ...prev, rating: v ? Number.parseInt(v) : undefined }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Reyting yo'q" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Reyting yo'q</SelectItem>
                {[1, 2, 3, 4, 5].map((r) => (
                  <SelectItem key={r} value={String(r)}>
                    ⭐ {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Eslatmalar</Label>
            <Textarea
              id="notes"
              value={editedData.notes || ""}
              onChange={(e) => setEditedData((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Shaxsiy eslatmalaringizni qo'shing..."
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={isSaving} className="flex-1">
              {isSaving ? <Spinner className="mr-2" /> : null}
              Saqlash
            </Button>
            <Button variant="outline" onClick={() => setIsEditing(false)} className="flex-1">
              Bekor qilish
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

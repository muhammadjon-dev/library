"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"

const GENRES = [
  "Badiiy adabiyot",
  "Oʻzbekiston tarixi",
  "Ilmiy fantastika",
  "Fantaziya",
  "Detektiv",
  "Sevgi saxnasi",
  "Biografiya",
  "Tarix",
  "Oʻz-oʻzini inkishof",
  "Shior",
  "Drama",
  "Boshqa",
]

interface BookFormProps {
  onSuccess?: () => void
  initialData?: any
  bookId?: number
}

export function BookForm({ onSuccess, initialData, bookId }: BookFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    author: initialData?.author || "",
    isbn: initialData?.isbn || "",
    genre: initialData?.genre || "",
    description: initialData?.description || "",
    pages: initialData?.pages || "",
    published_year: initialData?.published_year || "",
    cover_image_url: initialData?.cover_image_url || "",
  })

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const dataToSend = {
        ...formData,
        pages: formData.pages === "" ? null : Number(formData.pages),
        published_year: formData.published_year === "" ? null : Number(formData.published_year),
      }

      const url = bookId ? `/api/books/${bookId}` : "/api/books"
      const method = bookId ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      })

      if (!response.ok) throw new Error("Failed to save book")

      onSuccess?.()
    } catch (error) {
      console.error("Error saving book:", error)
      alert("Failed to save book. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Sarlavha *</Label>
        <Input
          id="title"
          required
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          placeholder="Kitob sarlavhasi"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="author">Muallif *</Label>
        <Input
          id="author"
          required
          value={formData.author}
          onChange={(e) => handleChange("author", e.target.value)}
          placeholder="Muallif ismi"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="isbn">ISBN</Label>
          <Input
            id="isbn"
            value={formData.isbn}
            onChange={(e) => handleChange("isbn", e.target.value)}
            placeholder="ISBN"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="year">Chop etilgan yil</Label>
          <Input
            id="year"
            type="number"
            value={formData.published_year}
            onChange={(e) => handleChange("published_year", e.target.value)}
            placeholder="2024"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="genre">Janr</Label>
          <Select value={formData.genre} onValueChange={(v) => handleChange("genre", v)}>
            <SelectTrigger id="genre">
              <SelectValue placeholder="Janrni tanlang" />
            </SelectTrigger>
            <SelectContent>
              {GENRES.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pages">Bet soni</Label>
          <Input
            id="pages"
            type="number"
            value={formData.pages}
            onChange={(e) => handleChange("pages", e.target.value)}
            placeholder="Bet sonini kiriting"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="cover">Muqova rasmi URL</Label>
        <Input
          id="cover"
          value={formData.cover_image_url}
          onChange={(e) => handleChange("cover_image_url", e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Tasnifi</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Kitob tasnifi"
          rows={4}
        />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? <Spinner className="mr-2" /> : null}
        {bookId ? "Kitobni yangilash" : "Kitob qo'shish"}
      </Button>
    </form>
  )
}

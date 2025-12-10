"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"

interface Stats {
  total_books: number
  completed_books: number
  reading_books: number
  to_read_books: number
  avg_rating: number
  total_pages: number
}

export function LibraryStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/stats")
        const data = await response.json()
        setStats(data)
      } catch (error) {
        console.error("Error fetching stats:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (isLoading || !stats) {
    return null
  }

  const statCards = [
    { label: "Jami kitoblar", value: stats.total_books, color: "bg-blue-50" },
    { label: "O'qilgan", value: stats.completed_books, color: "bg-green-50" },
    { label: "Mutolaada", value: stats.reading_books, color: "bg-amber-50" },
    { label: "O'qilmagan", value: stats.to_read_books, color: "bg-purple-50" },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <Card key={stat.label} className={`p-4 ${stat.color}`}>
          <p className="text-sm text-muted-foreground">{stat.label}</p>
          <p className="text-2xl font-bold text-foreground">{stat.value}</p>
        </Card>
      ))}
    </div>
  )
}

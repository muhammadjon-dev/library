"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { getAuthToken } from "@/lib/auth"
import { ArrowLeft } from "lucide-react"

export default function SettingsPage() {
  const [email, setEmail] = useState("")
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const router = useRouter()

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      router.push("/myadmin")
      return
    }
    setEmail(token)
    setNewEmail(token)
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (newPassword && newPassword !== confirmPassword) {
      setError("Yangi parollar mos emas")
      return
    }

    if (!oldPassword) {
      setError("Hozirgi parolingizni kiriting")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch("/api/auth/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldPassword,
          newEmail: newEmail || undefined,
          newPassword: newPassword || undefined,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Yangilashda xato")
        return
      }

      setSuccess("Sozlamalar muvaffaqiyatli yangilandi")
      setOldPassword("")
      setNewPassword("")
      setConfirmPassword("")

      if (newEmail !== email) {
        setTimeout(() => router.push("/myadmin"), 1500)
      }
    } catch (error) {
      setError("Xato yuz berdi")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6 gap-2">
          <ArrowLeft className="w-4 h-4" />
          Orqaga
        </Button>

        <Card className="p-8">
          <h1 className="text-2xl font-bold mb-6">Xisob sozlamalari</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="current-email">Joriy Email</Label>
              <Input id="current-email" type="email" value={email} disabled className="bg-muted" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-email">Yangi Email (ixtiyoriy)</Label>
              <Input
                id="new-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="yangi@email.com"
              />
            </div>

            <hr className="my-6" />

            <div className="space-y-2">
              <Label htmlFor="old-password">Hozirgi parol *</Label>
              <Input
                id="old-password"
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Hozirgi parolingizni kiriting"
                required
              />
              <p className="text-xs text-muted-foreground">Email yoki parolni o'zgartirishni tasdiqlash uchun zarur</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-password">Yangi parol (ixtiyoriy)</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Yangi parolni kiriting"
              />
            </div>

            {newPassword && (
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Parolni tasdiqlang *</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Parolni takrorlang"
                  required
                />
              </div>
            )}

            {error && <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">{error}</div>}

            {success && (
              <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">{success}</div>
            )}

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? "Yangilaniyor..." : "Saqlash"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}

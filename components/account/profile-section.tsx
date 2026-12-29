"use client"

import type React from "react"
import { useState, useEffect } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import { Mail, Lock, UserIcon, AlertCircle, Edit2, Save, X } from "lucide-react"

interface ProfileSectionProps {
  user: User
}

export default function ProfileSection({ user }: ProfileSectionProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [username, setUsername] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [avatarUrl, setAvatarUrl] = useState("")
  const [editingDisplayName, setEditingDisplayName] = useState(false)
  const [newDisplayName, setNewDisplayName] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from("user_profiles")
          .select("username, display_name, avatar_url")
          .eq("id", user.id)
          .single()

        if (error) throw error
        if (data) {
          setUsername(data.username)
          setDisplayName(data.display_name || "")
          setAvatarUrl(data.avatar_url || "")
          setNewDisplayName(data.display_name || "")
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error)
      }
    }

    if (user.id) {
      fetchProfile()
    }
  }, [user.id, supabase])

  const handleUpdateDisplayName = async () => {
    if (!newDisplayName.trim()) {
      toast({ title: "Error", description: "Display name cannot be empty", variant: "destructive" })
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from("user_profiles")
        .update({ display_name: newDisplayName.trim(), updated_at: new Date().toISOString() })
        .eq("id", user.id)

      if (error) throw error

      setDisplayName(newDisplayName.trim())
      setEditingDisplayName(false)
      toast({ title: "Success", description: "Display name updated successfully" })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update display name",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newPassword || !confirmPassword) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" })
      return
    }

    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "Passwords do not match", variant: "destructive" })
      return
    }

    if (newPassword.length < 8) {
      toast({ title: "Error", description: "Password must be at least 8 characters", variant: "destructive" })
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error

      setNewPassword("")
      setConfirmPassword("")
      toast({ title: "Success", description: "Password updated successfully" })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update password",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Display Name Card */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-green-900 mb-4 flex items-center gap-2">
          <UserIcon className="h-5 w-5" />
          Display Name
        </h2>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          {editingDisplayName ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
                placeholder="Enter display name"
                className="flex-1"
                disabled={loading}
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleUpdateDisplayName}
                  disabled={loading}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
                <Button
                  onClick={() => {
                    setEditingDisplayName(false)
                    setNewDisplayName(displayName)
                  }}
                  variant="outline"
                  size="sm"
                  disabled={loading}
                >
                  <X className="h-4 w-4 mr-1" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-900 font-medium text-lg">
                  {displayName || <span className="text-green-600 italic">No display name set</span>}
                </p>
                <p className="text-sm text-green-700 mt-1">This is how others will see you</p>
              </div>
              <Button
                onClick={() => setEditingDisplayName(true)}
                variant="ghost"
                size="sm"
                className="text-green-600 hover:text-green-700"
              >
                <Edit2 className="h-4 w-4 mr-1" />
                Edit
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-green-900 mb-4 flex items-center gap-2">
          <UserIcon className="h-5 w-5" />
          Username
        </h2>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-green-900 font-medium">@{username}</p>
          <p className="text-sm text-green-700 mt-2">Your unique identifier on VitaVege</p>
        </div>
      </Card>

      {/* Profile Info Card */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-green-900 mb-4 flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Email Address
        </h2>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-green-900 font-medium">{user.email}</p>
          <p className="text-sm text-green-700 mt-2">
            {user.email_confirmed_at ? (
              <span className="text-green-600">Email verified</span>
            ) : (
              <span className="text-yellow-600">Email not yet verified</span>
            )}
          </p>
        </div>
      </Card>

      {/* Change Password Card */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-green-900 mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5" />
          Change Password
        </h2>
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-green-900 mb-2">New Password</label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              disabled={loading}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-green-900 mb-2">Confirm Password</label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              disabled={loading}
              className="w-full"
            />
          </div>
          <div className="flex items-gap-2 bg-green-50 border border-green-200 p-3 rounded-lg">
            <AlertCircle className="h-4 w-4 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">Password must be at least 8 characters long</p>
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white">
            {loading ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </Card>
    </div>
  )
}

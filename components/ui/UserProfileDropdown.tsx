"use client"

import { useRef, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { User } from "@supabase/supabase-js"
import type { SupabaseClient } from "@supabase/supabase-js"
import { ChevronDown, LogOut, Settings } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface UserProfileDropdownProps {
  user: User
  supabase: SupabaseClient
  isProfileOpen: boolean
  setIsProfileOpen: (isOpen: boolean) => void
}

export default function UserProfileDropdown({
  user,
  supabase,
  isProfileOpen,
  setIsProfileOpen,
}: UserProfileDropdownProps) {
  const router = useRouter()
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [username, setUsername] = useState<string>("")
  const [displayName, setDisplayName] = useState<string>("")

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from("user_profiles")
          .select("username, display_name")
          .eq("id", user.id)
          .single()

        if (error) throw error
        if (data) {
          setUsername(data.username)
          setDisplayName(data.display_name || "")
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error)
      }
    }

    if (user.id) {
      fetchProfile()
    }
  }, [user.id, supabase])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [setIsProfileOpen])

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      toast({ title: "Success", description: "You have been logged out." })
      router.push("/")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      })
    }
  }

  const shownName = displayName || username || user.email?.split("@")[0] || "User"
  const displayInitial = shownName.charAt(0).toUpperCase()

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsProfileOpen(!isProfileOpen)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-100 hover:bg-green-200 text-green-900 transition-all duration-300 hover:scale-105"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-semibold text-sm">
          {displayInitial}
        </div>
        <ChevronDown className={`h-4 w-4 transition-transform ${isProfileOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Menu */}
      {isProfileOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-green-200 overflow-hidden animate-slide-up z-50">
          <div className="px-4 py-3 border-b border-green-100 bg-green-50">
            <p className="text-xs text-green-600 font-medium">LOGGED IN AS</p>
            <p className="text-sm font-semibold text-green-900 truncate">{shownName}</p>
            {username && <p className="text-xs text-green-600 mt-0.5">@{username}</p>}
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <Link
              href="/account"
              className="flex items-center gap-3 px-4 py-2 text-sm text-green-700 hover:bg-green-50 transition-colors"
              onClick={() => setIsProfileOpen(false)}
            >
              <Settings className="h-4 w-4" />
              Account Settings
            </Link>
            <button
              onClick={() => {
                handleLogout()
                setIsProfileOpen(false)
              }}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-700 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

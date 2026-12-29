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
        className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-2 pr-3 text-foreground transition-colors hover:bg-secondary"
      >
        <div className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {displayInitial}
        </div>
        <ChevronDown className={`h-4 w-4 transition-transform ${isProfileOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Menu */}
      {isProfileOpen && (
        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-card shadow-large animate-slide-up z-50">
          <div className="border-b border-border bg-secondary px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Logged in as</p>
            <p className="truncate text-sm font-semibold text-foreground">{shownName}</p>
            {username && <p className="mt-0.5 text-xs text-muted-foreground">@{username}</p>}
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <Link
              href="/account"
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-secondary"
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
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive/5"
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

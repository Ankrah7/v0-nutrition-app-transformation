"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import { LogOut, Mail, Settings, Utensils, Heart, ShoppingCart, Trash2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "@/hooks/use-toast"
import ProfileSection from "@/components/account/profile-section"
import PreferencesSection from "@/components/account/preferences-section"
import SavedMealPlansSection from "@/components/account/saved-meal-plans-section"
import { FavoritesSection } from "@/components/account/favorites-section"
import { GroceryListSection } from "@/components/account/grocery-list-section"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"

type TabType = "profile" | "preferences" | "meal-plans" | "favorites" | "grocery"

const tabLabels: Record<TabType, string> = {
  profile: "Profile",
  preferences: "Preferences",
  "meal-plans": "Meal Plans",
  favorites: "Favorites",
  grocery: "Grocery List",
}

function TabHandler({ setActiveTab }: { setActiveTab: (tab: TabType) => void }) {
  const searchParams = useSearchParams()

  useEffect(() => {
    const tab = searchParams.get("tab")
    if (tab === "saved-plans" || tab === "meal-plans") {
      setActiveTab("meal-plans")
    } else if (tab === "preferences") {
      setActiveTab("preferences")
    } else if (tab === "profile") {
      setActiveTab("profile")
    } else if (tab === "favorites") {
      setActiveTab("favorites")
    } else if (tab === "grocery") {
      setActiveTab("grocery")
    }
  }, [searchParams, setActiveTab])

  return null
}

export default function AccountPage() {
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [authChecked, setAuthChecked] = useState(false)
  const [activeTab, setActiveTab] = useState<TabType>("profile")
  const [deleteConfirm, setDeleteConfirm] = useState("")
  const [deleting, setDeleting] = useState(false)

  const handleDeleteAccount = async () => {
    setDeleting(true)
    try {
      const res = await fetch("/api/account/delete", { method: "DELETE" })
      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || "Failed to delete account")
      }

      await supabase.auth.signOut()
      toast({
        title: "Account Deleted",
        description: "Your account and data have been permanently removed.",
      })
      router.replace("/")
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete account",
        variant: "destructive",
      })
      setDeleting(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser()

        setAuthChecked(true)

        if (error || !user) {
          router.replace("/auth/login?redirect=/account")
          return
        }

        setUser(user)
      } catch (error) {
        console.error("Error fetching user:", error)
        setAuthChecked(true)
        router.replace("/auth/login")
      } finally {
        setLoading(false)
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [supabase, router])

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

  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          <p className="mt-4 text-green-700 dark:text-green-300 font-medium text-sm sm:text-base">
            Loading your account...
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 py-4 sm:py-6 lg:py-8 px-3 sm:px-6 lg:px-8 pb-24 md:pb-8">
      <Suspense fallback={null}>
        <TabHandler setActiveTab={setActiveTab} />
      </Suspense>

      <div className="max-w-4xl mx-auto">
        <Breadcrumbs items={[{ label: "Account", href: "/account" }, { label: tabLabels[activeTab] }]} />

        {/* Header */}
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-900 dark:text-green-100 mb-1 sm:mb-2">
            My Account
          </h1>
          <p className="text-xs sm:text-sm lg:text-base text-green-700 dark:text-green-300">
            Manage your profile and preferences
          </p>
        </div>

        <div className="flex overflow-x-auto gap-1 sm:gap-2 lg:gap-3 mb-4 sm:mb-6 lg:mb-8 border-b border-green-200 dark:border-green-800 pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide snap-x snap-mandatory">
          {[
            { key: "profile" as TabType, icon: Mail, label: "Profile" },
            { key: "preferences" as TabType, icon: Settings, label: "Preferences" },
            { key: "meal-plans" as TabType, icon: Utensils, label: "Meals" },
            { key: "favorites" as TabType, icon: Heart, label: "Favorites" },
            { key: "grocery" as TabType, icon: ShoppingCart, label: "Grocery" },
          ].map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`px-2 sm:px-3 lg:px-4 py-2 sm:py-2.5 lg:py-3 font-medium border-b-2 transition-all whitespace-nowrap flex-shrink-0 snap-center ${
                activeTab === key
                  ? "text-green-900 dark:text-green-100 border-green-500"
                  : "text-green-600 dark:text-green-400 border-transparent hover:text-green-700 dark:hover:text-green-300"
              }`}
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm lg:text-base">{label}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-4 sm:space-y-6 lg:space-y-8">
          {activeTab === "profile" && <ProfileSection user={user} />}
          {activeTab === "preferences" && <PreferencesSection user={user} />}
          {activeTab === "meal-plans" && <SavedMealPlansSection user={user} />}
          {activeTab === "favorites" && <FavoritesSection />}
          {activeTab === "grocery" && <GroceryListSection />}

          {/* Logout Button */}
          <Card className="bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 p-3 sm:p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div>
                <h3 className="font-semibold text-red-900 dark:text-red-100 mb-0.5 sm:mb-1 text-sm sm:text-base">
                  Logout
                </h3>
                <p className="text-xs sm:text-sm text-red-700 dark:text-red-300">End your session securely</p>
              </div>
              <Button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto text-xs sm:text-sm"
                size="sm"
              >
                <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Logout
              </Button>
            </div>
          </Card>

          {/* Delete Account */}
          <Card className="bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-800 p-3 sm:p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div>
                <h3 className="font-semibold text-red-900 dark:text-red-100 mb-0.5 sm:mb-1 text-sm sm:text-base">
                  Delete Account
                </h3>
                <p className="text-xs sm:text-sm text-red-700 dark:text-red-300">
                  Permanently delete your account and all associated data. This cannot be undone.
                </p>
              </div>
              <AlertDialog
                onOpenChange={(open) => {
                  if (!open) setDeleteConfirm("")
                }}
              >
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-red-600 text-red-700 hover:bg-red-600 hover:text-white dark:text-red-300 w-full sm:w-auto text-xs sm:text-sm bg-transparent"
                    size="sm"
                  >
                    <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                    Delete Account
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete your account, profile, saved meal plans, grocery
                      lists, favorites, and preferences. This action is irreversible.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <div className="space-y-2 py-2">
                    <Label htmlFor="delete-confirm" className="text-sm">
                      Type <span className="font-bold">DELETE</span> to confirm
                    </Label>
                    <Input
                      id="delete-confirm"
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder="DELETE"
                      autoComplete="off"
                    />
                  </div>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={(e) => {
                        e.preventDefault()
                        handleDeleteAccount()
                      }}
                      disabled={deleteConfirm !== "DELETE" || deleting}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      {deleting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Deleting...
                        </>
                      ) : (
                        "Delete Account"
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

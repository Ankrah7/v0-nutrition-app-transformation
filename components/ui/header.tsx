"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, X, ExternalLink, LayoutDashboard, Search, Shield, ShoppingCart, MessageCircle } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import UserProfileDropdown from "@/components/ui/UserProfileDropdown"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { SearchDialog } from "@/components/ui/search-dialog"

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const supabase = createClient()
  const { itemCount } = useCart()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        const { data: profile } = await supabase.from("user_profiles").select("is_admin").eq("id", user.id).single()
        setIsAdmin(profile?.is_admin || false)
      }
    }
    getUser()

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setIsSearchOpen(true)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [supabase])

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <header className="sticky top-0 z-50 glass border-b border-green-100/50 shadow-soft dark:border-green-900/50 dark:bg-background/80">
      <div className="container-responsive">
        <div className="flex items-center justify-between h-16 sm:h-18 lg:h-20">
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity"></div>
              <div className="relative w-8 h-8 sm:w-10 sm:h-10 group-hover:scale-110 transition-transform">
                <Image src="/logo.png" alt="VitaVege Logo" fill className="object-contain drop-shadow-lg" />
              </div>
            </div>
            <span className="font-bold text-lg sm:text-xl gradient-text">VitaVege</span>
          </Link>

          {/* Desktop Navigation - reduced padding for tighter fit */}
          <nav className="hidden lg:flex items-center space-x-0.5 xl:space-x-1">
            <Link
              href="/dashboard"
              className="px-2 xl:px-3 py-2 text-sm font-medium text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-1"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden xl:inline">Dashboard</span>
            </Link>
            {[
              { href: "/vitavege-kitchen", label: "Order" },
              { href: "/meal-planner", label: "Planner" },
              { href: "/grocery-list", label: "Grocery" },
              { href: "/learn", label: "Learn" },
              { href: "/account", label: "Account" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-2 xl:px-3 py-2 text-sm font-medium text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl transition-all duration-300 hover:scale-105"
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className="px-2 xl:px-3 py-2 text-sm font-medium text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 hover:bg-amber-50 dark:hover:bg-amber-900/50 rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-1"
              >
                <Shield className="h-4 w-4" />
                <span className="hidden xl:inline">Admin</span>
              </Link>
            )}
            <a
              href="https://companion.vitavegehealth.org/recipes"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 xl:px-3 py-2 text-sm font-medium text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-1 group"
            >
              Recipes
              <ExternalLink className="h-3 w-3 group-hover:scale-110 transition-transform" />
            </a>
            <a
              href="https://vitavegehealth.org/shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 xl:px-3 py-2 text-sm font-medium text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-1 group"
            >
              Shop
              <ExternalLink className="h-3 w-3 group-hover:scale-110 transition-transform" />
            </a>
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 rounded-xl text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 transition-all duration-300 flex items-center gap-2"
            >
              <Search className="h-5 w-5" />
              <span className="text-sm text-green-500 hidden xl:inline">⌘K</span>
            </button>

            {/* Cart Icon */}
            {/*<Link
              href="/shop"
              className="relative p-2 rounded-xl text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 transition-all duration-300"
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>*/}

            {/* AI Chat Icon */}
            <Link
              href="/ai-chat"
              className="p-2 rounded-xl text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 transition-all duration-300"
            >
              <MessageCircle className="h-5 w-5" />
            </Link>

            <ThemeToggle />
            {user ? (
              <UserProfileDropdown
                user={user}
                supabase={supabase}
                setIsProfileOpen={setIsProfileOpen}
                isProfileOpen={isProfileOpen}
              />
            ) : (
              <Link
                href="/auth/signup"
                className="px-4 xl:px-6 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-medium transition-all duration-300 text-sm"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-3 rounded-xl text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 transition-all duration-300"
            >
              <Search className="h-5 w-5" />
            </button>
            <ThemeToggle />
            <button
              onClick={toggleMenu}
              className="p-3 rounded-xl text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 focus:outline-none mobile-btn transition-all duration-300 hover:scale-105"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 space-y-2 border-t border-green-100/50 dark:border-green-900/50 glass-green dark:bg-background/80 backdrop-blur-xl animate-slide-up">
            <Link
              href="/dashboard"
              className="block px-4 py-3 text-base font-medium text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl mobile-btn transition-all duration-300 flex items-center gap-2"
              onClick={() => setIsMenuOpen(false)}
            >
              <LayoutDashboard className="h-5 w-5" />
              Dashboard
            </Link>
            {[
              { href: "/vitavege-kitchen", label: "Order Meal" },
              { href: "/meal-planner", label: "Meal Planner" },
              { href: "/grocery-list", label: "Grocery List" },
              { href: "/learn", label: "Learn" },
              { href: "/account", label: "Account" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-4 py-3 text-base font-medium text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl mobile-btn transition-all duration-300"
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                className="block px-4 py-3 text-base font-medium text-amber-700 dark:text-amber-300 hover:text-amber-900 hover:bg-amber-50 dark:hover:bg-amber-900/50 rounded-xl flex items-center gap-2 mobile-btn transition-all duration-300"
                onClick={() => setIsMenuOpen(false)}
              >
                <Shield className="h-5 w-5" />
                Admin Panel
              </Link>
            )}
            <a
              href="https://companion.vitavegehealth.org/recipes"
              target="_blank"
              rel="noopener noreferrer"
              className="block px-4 py-3 text-base font-medium text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl flex items-center gap-2 mobile-btn transition-all duration-300"
              onClick={() => setIsMenuOpen(false)}
            >
              Recipes <ExternalLink className="h-4 w-4" />
            </a>
            {/*<a
              href="https://vitavegeservices.com/shop/"
              target="_blank"
              rel="noopener noreferrer"
              className="block px-4 py-3 text-base font-medium text-green-700 dark:text-green-300 hover:text-green-900 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-xl flex items-center gap-2 mobile-btn transition-all duration-300"
              onClick={() => setIsMenuOpen(false)}
            >
              Shop <ExternalLink className="h-4 w-4" />
            </a>*/}
          </div>
        )}
      </div>

      <SearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </header>
  )
}

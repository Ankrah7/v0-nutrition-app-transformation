"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Menu, X, ExternalLink, LayoutDashboard, Search, Shield, MessageCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import UserProfileDropdown from "@/components/ui/UserProfileDropdown"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { SearchDialog } from "@/components/ui/search-dialog"
import { Button } from "@/components/ui/button"

const navLinkClass =
  "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-foreground/75 transition-colors hover:bg-secondary hover:text-foreground xl:px-3.5"

const mealLinks = [
  { href: "/meal-planner", label: "Planner" },
  { href: "/grocery-list", label: "Grocery" },
]

const publicLinks = [
  { href: "/recipes", label: "Recipes" },
  { href: "/learn", label: "Learn" },
]

export function Header() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const supabase = createClient()

  const isMinimalChrome = pathname?.startsWith("/auth") || pathname?.startsWith("/onboarding")

  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const getUser = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        setUser(user)

        if (user) {
          const { data: profile } = await supabase.from("user_profiles").select("is_admin").eq("id", user.id).single()
          setIsAdmin(profile?.is_admin || false)
        }
      } finally {
        setAuthReady(true)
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

  if (isMinimalChrome) {
    return null
  }

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="container-responsive">
        <div className="flex h-16 items-center justify-between lg:h-20">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="VitaVege home">
            <span className="relative h-9 w-9 sm:h-10 sm:w-10">
              <Image src="/logo.png" alt="" fill className="object-contain" priority />
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground sm:text-xl">VitaVege</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {user && (
              <Link href="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden xl:inline">Dashboard</span>
              </Link>
            )}
            <Link href="/vitavege-kitchen" className={navLinkClass}>
              Kitchen
            </Link>
            {user &&
              mealLinks.map((item) => (
                <Link key={item.href} href={item.href} className={navLinkClass}>
                  {item.label}
                </Link>
              ))}
            {publicLinks.map((item) => (
              <Link key={item.href} href={item.href} className={navLinkClass}>
                {item.label}
              </Link>
            ))}
            {user && (
              <Link href="/account" className={navLinkClass}>
                Account
              </Link>
            )}
            {isAdmin && (
              <Link href="/admin" className={navLinkClass}>
                <Shield className="h-4 w-4" />
                <span className="hidden xl:inline">Admin</span>
              </Link>
            )}
            <a
              href="https://vitavegehealth.org/shop/"
              target="_blank"
              rel="noopener noreferrer"
              className={navLinkClass}
            >
              Shop
              <ExternalLink className="h-3 w-3" />
            </a>
          </nav>

          <div className="hidden items-center gap-1.5 lg:flex">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search recipes and pages"
              className="flex h-10 w-48 items-center gap-2 rounded-full border border-border bg-muted/60 px-3.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted xl:w-60"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1 truncate text-left">Search meals…</span>
              <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium xl:inline">
                Ctrl K
              </kbd>
            </button>

            <Link
              href="/ai-chat"
              aria-label="Open nutrition chatbot"
              className="rounded-lg p-2 text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
            >
              <MessageCircle className="h-5 w-5" />
            </Link>

            <ThemeToggle />

            {authReady &&
              (user ? (
                <UserProfileDropdown
                  user={user}
                  supabase={supabase}
                  setIsProfileOpen={setIsProfileOpen}
                  isProfileOpen={isProfileOpen}
                />
              ) : (
                <div className="ml-1 flex items-center gap-1.5">
                  <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-4">
                    <Link href="/auth/login">Sign in</Link>
                  </Button>
                  <Button asChild size="sm" className="h-9 rounded-full px-4 hover:bg-brand-hover">
                    <Link href="/auth/signup">Get started</Link>
                  </Button>
                </div>
              ))}
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search recipes and pages"
              className="rounded-lg p-2.5 text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Search className="h-5 w-5" />
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="rounded-lg p-2.5 text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className="space-y-1 border-t border-border bg-background py-4 lg:hidden"
          >
            {user && (
              <Link href="/dashboard" onClick={closeMenu} className={`${navLinkClass} px-3 py-3 text-base`}>
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </Link>
            )}
            <Link href="/vitavege-kitchen" onClick={closeMenu} className={`${navLinkClass} px-3 py-3 text-base`}>
              Kitchen
            </Link>
            {user &&
              mealLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={`${navLinkClass} px-3 py-3 text-base`}
                >
                  {item.label}
                </Link>
              ))}
            {publicLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={`${navLinkClass} px-3 py-3 text-base`}
              >
                {item.label}
              </Link>
            ))}
            {user && (
              <Link href="/account" onClick={closeMenu} className={`${navLinkClass} px-3 py-3 text-base`}>
                Account
              </Link>
            )}
            {isAdmin && (
              <Link href="/admin" onClick={closeMenu} className={`${navLinkClass} px-3 py-3 text-base`}>
                <Shield className="h-5 w-5" />
                Admin
              </Link>
            )}
            <a
              href="https://vitavegehealth.org/shop/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              className={`${navLinkClass} px-3 py-3 text-base`}
            >
              Shop
              <ExternalLink className="h-4 w-4" />
            </a>

            {authReady && !user && (
              <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Button asChild variant="outline">
                  <Link href="/auth/login" onClick={closeMenu}>
                    Sign in
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/auth/signup" onClick={closeMenu}>
                    Get started
                  </Link>
                </Button>
              </div>
            )}
          </nav>
        )}
      </div>

      <SearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </header>
  )
}

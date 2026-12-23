"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Home, UtensilsCrossed, CalendarDays, User, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/vitavege-kitchen", icon: UtensilsCrossed, label: "Kitchen" },
  { href: "/meal-planner", icon: CalendarDays, label: "Planner" },
  { href: "/ai-chat", icon: MessageCircle, label: "Assistant" },
  { href: "/account", icon: User, label: "Account" },
]

export function MobileBottomNav() {
  const pathname = usePathname()

  if (pathname?.startsWith("/auth") || pathname?.startsWith("/onboarding")) {
    return null
  }

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-lg safe-area-bottom md:hidden"
    >
      <div className="flex h-16 items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex h-full w-full flex-col items-center justify-center gap-0.5 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[11px] font-medium">{item.label}</span>
              {isActive && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-primary" />}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

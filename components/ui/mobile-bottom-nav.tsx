"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Home, UtensilsCrossed, ShoppingBag, User, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCart } from "@/contexts/cart-context"

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/vitavege-kitchen", icon: UtensilsCrossed, label: "Kitchen" },
  { href: "/meal-planner", icon: ShoppingBag, label: "Planner" },
  /*{ href: "/shop", icon: ShoppingBag, label: "Shop", showCart: true },*/
  { href: "/ai-chat", icon: MessageCircle, label: "Assistant" },
  { href: "/account", icon: User, label: "Account" },
]

export function MobileBottomNav() {
  const pathname = usePathname()
  const { itemCount } = useCart()

  // Don't show on auth pages
  if (pathname?.startsWith("/auth")) {
    return null
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center w-full h-full gap-0.5 transition-colors",
                isActive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <div className="relative">
                <item.icon className={cn("h-5 w-5", isActive && "fill-current")} />
                {item.showCart && itemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-emerald-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                    {itemCount > 9 ? "9+" : itemCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-emerald-600" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  Search,
  X,
  ArrowRight,
  Utensils,
  BookOpen,
  ShoppingBag,
  LayoutDashboard,
  User,
  Leaf,
  Apple,
  Calculator,
  ShoppingCart,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

interface SearchResult {
  title: string
  description: string
  href: string
  icon: React.ReactNode
  category: string
}

const searchableItems: SearchResult[] = [
  {
    title: "Dashboard",
    description: "View your nutrition overview",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
    category: "Pages",
  },
  {
    title: "Meal Planner",
    description: "Create personalized meal plans",
    href: "/meal-planner",
    icon: <Utensils className="h-4 w-4" />,
    category: "Pages",
  },
  {
    title: "Order Meals",
    description: "Order from VitaVege Kitchen",
    href: "/vitavege-kitchen",
    icon: <ShoppingBag className="h-4 w-4" />,
    category: "Pages",
  },
  {
    title: "Grocery List",
    description: "Manage your grocery list",
    href: "/grocery-list",
    icon: <ShoppingCart className="h-4 w-4" />,
    category: "Pages",
  },
  {
    title: "Learn",
    description: "Nutrition education resources",
    href: "/learn",
    icon: <BookOpen className="h-4 w-4" />,
    category: "Pages",
  },
  {
    title: "Account Settings",
    description: "Manage your profile",
    href: "/account",
    icon: <User className="h-4 w-4" />,
    category: "Pages",
  },
  {
    title: "Daily Dozen",
    description: "Track daily nutrition goals",
    href: "/daily-dozen",
    icon: <Leaf className="h-4 w-4" />,
    category: "Tools",
  },
  {
    title: "Fiber Tracker",
    description: "Monitor fiber intake",
    href: "/fiber-tracker",
    icon: <Apple className="h-4 w-4" />,
    category: "Tools",
  },
  {
    title: "Nutrition Scanner",
    description: "Scan food for nutrition info",
    href: "/nutrition-scanner",
    icon: <Calculator className="h-4 w-4" />,
    category: "Tools",
  },
  {
    title: "Saved Meal Plans",
    description: "View your saved meal plans",
    href: "/account?tab=meal-plans",
    icon: <Utensils className="h-4 w-4" />,
    category: "Account",
  },
  {
    title: "Favorites",
    description: "View favorite recipes",
    href: "/account?tab=favorites",
    icon: <Utensils className="h-4 w-4" />,
    category: "Account",
  },
  {
    title: "Preferences",
    description: "Dietary preferences",
    href: "/account?tab=preferences",
    icon: <User className="h-4 w-4" />,
    category: "Account",
  },
  {
    title: "Grocery List",
    description: "Saved grocery lists",
    href: "/account?tab=grocery",
    icon: <ShoppingCart className="h-4 w-4" />,
    category: "Account",
  },
]

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery("")
      setResults([])
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  useEffect(() => {
    if (query.trim() === "") {
      setResults([])
      return
    }

    const filtered = searchableItems.filter(
      (item) =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.description.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase()),
    )
    setResults(filtered)
    setSelectedIndex(0)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev))
    } else if (e.key === "Enter" && results.length > 0) {
      e.preventDefault()
      navigateTo(results[selectedIndex].href)
    }
  }

  const navigateTo = (href: string) => {
    router.push(href)
    onOpenChange(false)
  }

  // Group results by category
  const groupedResults = results.reduce(
    (acc, result) => {
      if (!acc[result.category]) {
        acc[result.category] = []
      }
      acc[result.category].push(result)
      return acc
    },
    {} as Record<string, SearchResult[]>,
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="sr-only">Search</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search pages, tools, settings..."
              className="pl-10 pr-10 py-3 text-base border-green-200 dark:border-green-800 focus:border-green-500"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400 hover:text-green-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {results.length > 0 && (
          <div className="max-h-80 overflow-y-auto border-t border-green-100 dark:border-green-900">
            {Object.entries(groupedResults).map(([category, items]) => (
              <div key={category}>
                <div className="px-4 py-2 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/50">
                  {category}
                </div>
                {items.map((result, index) => {
                  const globalIndex = results.indexOf(result)
                  return (
                    <button
                      key={result.href}
                      onClick={() => navigateTo(result.href)}
                      className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                        globalIndex === selectedIndex
                          ? "bg-green-100 dark:bg-green-900/50"
                          : "hover:bg-green-50 dark:hover:bg-green-950/50"
                      }`}
                    >
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center text-green-600 dark:text-green-400">
                        {result.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-green-900 dark:text-green-100 text-sm">{result.title}</div>
                        <div className="text-xs text-green-600 dark:text-green-400 truncate">{result.description}</div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-green-400 flex-shrink-0" />
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <div className="p-8 text-center text-green-600 dark:text-green-400 border-t border-green-100 dark:border-green-900">
            <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No results found for "{query}"</p>
          </div>
        )}

        {!query && (
          <div className="p-4 border-t border-green-100 dark:border-green-900">
            <p className="text-xs text-green-500 dark:text-green-500 text-center">
              Type to search pages, tools, and settings
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

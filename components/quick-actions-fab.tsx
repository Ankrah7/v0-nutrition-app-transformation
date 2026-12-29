"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { createClient } from "@/lib/supabase/client"
import { toast } from "@/hooks/use-toast"
import {
  Sparkles,
  Droplets,
  UtensilsCrossed,
  CheckCircle2,
  X,
  Minus,
  Plus,
  ShoppingCart,
  Scan,
  Clock,
  BookOpen,
  Wheat, // Declared Wheat variable
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface AppSettings {
  grocery_store_enabled: boolean
  nutrition_scanner_enabled: boolean
}

interface GroceryItem {
  id: string
  name: string
  quantity: string
  category: string
  checked: boolean
}
import { cn } from "@/lib/utils"
import { useCart } from "@/contexts/cart-context"

export function QuickActionsFAB() {
  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [waterCount, setWaterCount] = useState(0)
  const [waterGoal, setWaterGoal] = useState(8)
  const [isLoading, setIsLoading] = useState(false)
  const [appSettings, setAppSettings] = useState<AppSettings>({
    grocery_store_enabled: false,
    nutrition_scanner_enabled: false,
  })
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([])
  const router = useRouter()
  const pathname = usePathname()
  const { items, itemCount, subtotal, total, removeItem, updateQuantity, store } = useCart()

  // Hide FAB on certain pages or when not logged in
  const hiddenPaths = ["/auth", "/admin", "/onboarding"]
  const shouldHide = hiddenPaths.some((path) => pathname?.startsWith(path))

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/app-settings")
        if (res.ok) {
          const data = await res.json()
          setAppSettings(data)
        }
      } catch (error) {
        console.error("Error fetching app settings:", error)
      }
    }
    fetchSettings()
  }, [])

  // Fetch user's active grocery list when grocery is enabled
  useEffect(() => {
    const fetchGroceryList = async () => {
      if (!user || !appSettings.grocery_store_enabled) {
        setGroceryItems([])
        return
      }
      try {
        const supabase = createClient()
        // Get the most recent saved grocery list
        const { data: savedList } = await supabase
          .from("saved_grocery_lists")
          .select("items")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single()
        
        if (savedList?.items) {
          const uncheckedItems = (savedList.items as GroceryItem[]).filter(item => !item.checked)
          setGroceryItems(uncheckedItems)
        } else {
          setGroceryItems([])
        }
      } catch (error) {
        // No saved list or error - that's okay
        setGroceryItems([])
      }
    }
    fetchGroceryList()
  }, [user, appSettings.grocery_store_enabled])

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        // Fetch today's hydration
        const today = new Date().toISOString().split("T")[0]
        const { data: hydrationLog } = await supabase
          .from("hydration_logs")
          .select("glasses, goal")
          .eq("user_id", user.id)
          .eq("date", today)
          .single()

        if (hydrationLog) {
          setWaterCount(hydrationLog.glasses || 0)
          setWaterGoal(hydrationLog.goal || 8)
        }

        // Also check nutrition goals
        const { data: goals } = await supabase
          .from("nutrition_goals")
          .select("daily_water_glasses")
          .eq("user_id", user.id)
          .single()

        if (goals?.daily_water_glasses) {
          setWaterGoal(goals.daily_water_glasses)
        }
      }
    }

    checkAuth()
  }, [pathname])

  const updateHydration = async (increment: boolean) => {
    if (!user) return

    setIsLoading(true)
    const newCount = increment
      ? Math.min(waterCount + 1, 20)
      : Math.max(waterCount - 1, 0)

    setWaterCount(newCount)

    try {
      const supabase = createClient()
      const today = new Date().toISOString().split("T")[0]

      await supabase.from("hydration_logs").upsert(
        {
          user_id: user.id,
          date: today,
          glasses: newCount,
          goal: waterGoal,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,date" }
      )

      if (increment) {
        toast({
          title: "Water logged!",
          description: `${newCount}/${waterGoal} glasses today`,
        })
      }
    } catch (error) {
      console.error("Error updating hydration:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // State for expanded cart view in FAB
  const [showCartItems, setShowCartItems] = useState(false)
  
  // Calculate total items including grocery (if enabled)
  const totalCartItems = itemCount + (appSettings.grocery_store_enabled ? groceryItems.length : 0)
  
  // Build description showing both cart and grocery
  const getCartDescription = () => {
    const parts = []
    if (itemCount > 0) {
      parts.push(`${itemCount} menu items`)
    }
    if (appSettings.grocery_store_enabled && groceryItems.length > 0) {
      parts.push(`${groceryItems.length} grocery items`)
    }
    if (parts.length === 0) {
      return "Your cart is empty"
    }
    return parts.join(" + ")
  }

  const quickActions = [
    {
      id: "cart",
      label: "View Cart",
      description: getCartDescription(),
      icon: ShoppingCart,
      color: "bg-emerald-500 hover:bg-emerald-600",
      href: totalCartItems > 0 ? undefined : "/vitavege-kitchen",
      badge: totalCartItems > 0 ? totalCartItems : null,
      onClick: totalCartItems > 0 ? () => setShowCartItems(!showCartItems) : undefined,
    },
    {
      id: "scanner",
      label: "Scan Food",
      description: appSettings.nutrition_scanner_enabled ? "Analyze nutrition" : "Coming Soon",
      icon: Scan,
      color: appSettings.nutrition_scanner_enabled ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gray-400",
      href: appSettings.nutrition_scanner_enabled ? "/nutrition-scanner" : undefined,
      disabled: !appSettings.nutrition_scanner_enabled,
    },
    {
      id: "meal",
      label: "Plan Meals",
      description: "Weekly planner",
      icon: UtensilsCrossed,
      color: "bg-orange-500 hover:bg-orange-600",
      href: "/meal-planner",
    },
{
      id: "recipes",
      label: "Recipes",
      description: "Browse plant-based",
      icon: BookOpen,
      color: "bg-amber-500 hover:bg-amber-600",
      href: "/recipes",
    },
    {
      id: "dozen",
      label: "Daily Dozen",
      description: "Healthy checklist",
      icon: CheckCircle2,
      color: "bg-green-500 hover:bg-green-600",
      href: "/daily-dozen",
    },
  ]

  if (shouldHide || !user) return null

  return (
    <div className="fixed bottom-24 left-4 z-40 md:hidden">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            size="lg"
            className={cn(
              "h-14 w-14 rounded-2xl shadow-lg transition-all duration-300 relative",
              isOpen
                ? "bg-red-500 hover:bg-red-600 rotate-45"
                : "bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700"
            )}
          >
            {isOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Sparkles className="h-6 w-6" />
            )}
            {/* Cart badge on FAB */}
            {!isOpen && itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="start"
          className="w-72 p-3 mb-2 rounded-2xl shadow-xl border-0 bg-background/95 backdrop-blur-xl"
          sideOffset={8}
        >
          <div className="space-y-2">
            {/* Water Quick Action with inline controls */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950/30 dark:to-teal-950/30">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 shadow-lg shadow-green-500/20">
                <Droplets className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Hydration</p>
                <p className="text-xs text-muted-foreground">
                  {waterCount}/{waterGoal} glasses
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-lg bg-transparent"
                  onClick={() => updateHydration(false)}
                  disabled={waterCount <= 0 || isLoading}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0 rounded-lg bg-transparent"
                  onClick={() => updateHydration(true)}
                  disabled={waterCount >= 20 || isLoading}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Other Quick Actions */}
            {quickActions.map((action) => (
              <div key={action.id}>
                <button
                  onClick={() => {
                    if ((action as any).disabled) return
                    if (action.onClick) {
                      action.onClick()
                    } else if (action.href) {
                      setIsOpen(false)
                      router.push(action.href)
                    }
                  }}
                  className={cn(
                    "flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-200 group",
                    (action as any).disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-muted/80"
                  )}
                >
                  <div className={cn("relative p-2.5 rounded-xl shadow-lg", action.color)}>
                    <action.icon className="h-5 w-5 text-white" />
                    {action.badge && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                        {action.badge > 9 ? "9+" : action.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <p className={cn(
                        "text-sm font-semibold transition-colors",
                        (action as any).disabled ? "text-muted-foreground" : "group-hover:text-emerald-600"
                      )}>{action.label}</p>
                      {(action as any).disabled && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800">
                          Soon
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{action.description}</p>
                  </div>
                </button>
                
                {/* Expandable cart items view */}
                {action.id === "cart" && showCartItems && totalCartItems > 0 && (
                  <div className="mx-3 mb-2 p-3 rounded-xl bg-muted/50 space-y-3 max-h-64 overflow-y-auto">
                    {/* VitaVege Kitchen Items */}
                    {items.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-green-700 dark:text-green-400 border-b border-green-200 dark:border-green-800 pb-1">
                          <UtensilsCrossed className="h-3 w-3" />
                          VitaVege Kitchen
                          {store && <span className="text-muted-foreground font-normal">({store.name})</span>}
                        </div>
                        {items.map((cartItem) => (
                          <div key={cartItem.item.id} className="flex items-center gap-2 text-sm">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{cartItem.item.name}</p>
                              <p className="text-xs text-muted-foreground">
                                GHS {((cartItem.item.unit_price || cartItem.item.selling_price || 0) * cartItem.quantity).toFixed(2)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-6 w-6 p-0 rounded bg-transparent"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateQuantity(cartItem.item.id, cartItem.quantity - 1)
                                }}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="text-xs w-5 text-center">{cartItem.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-6 w-6 p-0 rounded bg-transparent"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateQuantity(cartItem.item.id, cartItem.quantity + 1)
                                }}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                        {items.length > 0 && (
                          <div className="flex justify-between items-center pt-1">
                            <span className="text-xs font-medium text-muted-foreground">Subtotal: GHS {subtotal.toFixed(2)}</span>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-6 px-2 bg-transparent"
                              onClick={() => {
                                setIsOpen(false)
                                router.push("/shop/checkout")
                              }}
                            >
                              Checkout
                            </Button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Grocery Items (only when enabled) */}
                    {appSettings.grocery_store_enabled && groceryItems.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400 border-b border-amber-200 dark:border-amber-800 pb-1">
                          <ShoppingCart className="h-3 w-3" />
                          Grocery List
                          <span className="text-muted-foreground font-normal">({groceryItems.length} items)</span>
                        </div>
                        {groceryItems.slice(0, 5).map((item) => (
                          <div key={item.id} className="flex items-center gap-2 text-sm">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{item.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.quantity} • {item.category}
                              </p>
                            </div>
                          </div>
                        ))}
                        {groceryItems.length > 5 && (
                          <p className="text-xs text-muted-foreground">+{groceryItems.length - 5} more items</p>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full text-xs h-6 bg-transparent"
                          onClick={() => {
                            setIsOpen(false)
                            router.push("/grocery-list")
                          }}
                        >
                          View Full List
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Water progress ring around FAB */}
      {!isOpen && (
        <div className="absolute inset-0 pointer-events-none">
          <svg className="w-14 h-14 -rotate-90">
            <circle
              cx="28"
              cy="28"
              r="25"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-muted/20"
            />
            <circle
              cx="28"
              cy="28"
              r="25"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${(waterCount / waterGoal) * 157} 157`}
              strokeLinecap="round"
              className="text-green-500"
            />
          </svg>
        </div>
      )}
    </div>
  )
}

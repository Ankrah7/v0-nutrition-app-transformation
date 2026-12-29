"use client"

import { useEffect, useState, useMemo, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Download, Copy, Check, Trash2, Truck, ChevronDown, ChevronUp, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import type { GroceryItemDB } from "@/types/supabase"

interface SavedGroceryList {
  id: string
  name: string
  items: GroceryItemDB[]
  bulk_order_url: string | null
  created_at: string
  updated_at: string
}

const categoryColors: Record<string, string> = {
  Beans: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300",
  "Whole Grains": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
  Cruciferous: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
  Greens: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300",
  "Other Vegetables": "bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300",
  Berries: "bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-300",
  "Other Fruits": "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300",
  Flaxseed: "bg-stone-100 text-stone-800 dark:bg-stone-900/50 dark:text-stone-300",
  "Nuts & Seeds": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
  "Herbs & Spices": "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300",
  Beverages: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
}

export function GroceryListSection() {
  const [savedLists, setSavedLists] = useState<SavedGroceryList[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [expandedLists, setExpandedLists] = useState<Set<string>>(new Set())
  const [copied, setCopied] = useState<string | null>(null)
  const { toast } = useToast()

  const supabase = useMemo(() => createClient(), [])

  const loadGroceryLists = useCallback(
    async (showRefreshToast = false) => {
      console.log("[v0] loadGroceryLists called")
      if (showRefreshToast) setRefreshing(true)
      setLoading(true)

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        console.log("[v0] Current user:", user?.id)

        if (!user) {
          console.log("[v0] No user found - cannot load grocery lists")
          setLoading(false)
          setRefreshing(false)
          return
        }

        console.log("[v0] Fetching grocery lists for user:", user.id)

        const { data, error } = await supabase
          .from("saved_grocery_lists")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

        console.log("[v0] Fetched grocery lists - count:", data?.length)
        if (error) {
          console.error("[v0] Fetched grocery lists error:", error)
        }

        if (data && !error) {
          console.log("[v0] Setting saved lists:", data.length, "lists")
          setSavedLists(data)
          // Auto-expand the first list
          if (data.length > 0) {
            setExpandedLists(new Set([data[0].id]))
          }
          if (showRefreshToast) {
            toast({
              title: "Refreshed",
              description: `Found ${data.length} saved grocery list${data.length !== 1 ? "s" : ""}`,
            })
          }
        } else if (error) {
          console.error("[v0] Error loading grocery lists:", error)
          toast({
            title: "Error loading lists",
            description: error.message,
            variant: "destructive",
          })
        }
      } catch (err) {
        console.error("[v0] Unexpected error:", err)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [supabase, toast],
  )

  useEffect(() => {
    loadGroceryLists()
  }, [loadGroceryLists])

  const toggleList = (listId: string) => {
    const newExpanded = new Set(expandedLists)
    if (newExpanded.has(listId)) {
      newExpanded.delete(listId)
    } else {
      newExpanded.add(listId)
    }
    setExpandedLists(newExpanded)
  }

  const deleteList = async (listId: string) => {
    const { error } = await supabase.from("saved_grocery_lists").delete().eq("id", listId)

    if (!error) {
      setSavedLists(savedLists.filter((list) => list.id !== listId))
      toast({
        title: "List deleted",
        description: "Grocery list has been removed",
      })
    }
  }

  const toggleItemChecked = async (listId: string, itemId: string) => {
    const list = savedLists.find((l) => l.id === listId)
    if (!list) return

    const updatedItems = list.items.map((item) => (item.id === itemId ? { ...item, checked: !item.checked } : item))

    const { error } = await supabase
      .from("saved_grocery_lists")
      .update({ items: updatedItems, updated_at: new Date().toISOString() })
      .eq("id", listId)

    if (!error) {
      setSavedLists(savedLists.map((l) => (l.id === listId ? { ...l, items: updatedItems } : l)))
    }
  }

  const copyToClipboard = (list: SavedGroceryList) => {
    const text = list.items
      .map((item) => `${item.checked ? "✓" : "○"} ${item.name} (${item.quantity}) - ${item.category}`)
      .join("\n")

    navigator.clipboard.writeText(text)
    setCopied(list.id)
    setTimeout(() => setCopied(null), 2000)

    toast({
      title: "Copied",
      description: "Grocery list copied to clipboard",
    })
  }

  const exportList = (list: SavedGroceryList) => {
    const categories = [...new Set(list.items.map((item) => item.category))]
    const text =
      `Grocery List: ${list.name}\nCreated: ${new Date(list.created_at).toLocaleDateString()}\n${"=".repeat(40)}\n\n` +
      categories
        .map((category) => {
          const items = list.items.filter((item) => item.category === category)
          return `${category}:\n${items.map((item) => `  ${item.checked ? "✓" : "○"} ${item.name} (${item.quantity})`).join("\n")}`
        })
        .join("\n\n")

    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `grocery-list-${list.name.replace(/\s+/g, "-").toLowerCase()}.txt`
    a.click()
    URL.revokeObjectURL(url)

    toast({
      title: "Exported",
      description: "Grocery list downloaded",
    })
  }

  const orderAllItems = (list: SavedGroceryList) => {
    if (!list.bulk_order_url) {
      toast({
        title: "No order URL set",
        description: "This list doesn't have a bulk order URL configured",
        variant: "destructive",
      })
      return
    }

    const itemNames = list.items
      .filter((item) => !item.checked)
      .map((item) => encodeURIComponent(`${item.name}:${item.quantity}`))
      .join(",")

    window.open(`${list.bulk_order_url}${itemNames}`, "_blank")
  }

  const orderItem = (item: GroceryItemDB) => {
    if (!item.order_url) {
      toast({
        title: "No order URL",
        description: "This item doesn't have an order link set",
        variant: "destructive",
      })
      return
    }
    window.open(item.order_url, "_blank")
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-emerald-600" />
              Saved Grocery Lists
            </CardTitle>
            <CardDescription>Your saved grocery lists from the Grocery List tool</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadGroceryLists(true)}
            disabled={refreshing}
            className="bg-transparent"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {savedLists.length === 0 ? (
          <div className="text-center py-8">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No saved grocery lists yet</p>
            <p className="text-sm text-muted-foreground mt-2">Create a grocery list and save it to see it here</p>
            <Link href="/grocery-list">
              <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700">Create Grocery List</Button>
            </Link>
            <div>
              <a href="https://vitavegeservices.com/product-category/grocery/" target="_blank" rel="noopener noreferrer">
                <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700">Order Grocery</Button>
              </a>
            </div>  
          </div>
        ) : (
          <div className="space-y-4">
            {savedLists.map((list) => {
              const isExpanded = expandedLists.has(list.id)
              const groupedItems = list.items.reduce(
                (acc, item) => {
                  if (!acc[item.category]) acc[item.category] = []
                  acc[item.category].push(item)
                  return acc
                },
                {} as Record<string, GroceryItemDB[]>,
              )
              const checkedCount = list.items.filter((i) => i.checked).length

              return (
                <div key={list.id} className="border rounded-lg overflow-hidden">
                  {/* List Header */}
                  <div
                    className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/50 cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/50"
                    onClick={() => toggleList(list.id)}
                  >
                    <div>
                      <h3 className="font-medium">{list.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {checkedCount}/{list.items.length} items checked • Created{" "}
                        {new Date(list.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <div className="p-4 border-t">
                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            copyToClipboard(list)
                          }}
                          className="bg-transparent"
                        >
                          {copied === list.id ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
                          {copied === list.id ? "Copied" : "Copy"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            exportList(list)
                          }}
                          className="bg-transparent"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Export
                        </Button>
                        {list.bulk_order_url && (
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={(e) => {
                              e.stopPropagation()
                              orderAllItems(list)
                            }}
                          >
                            <Truck className="h-4 w-4 mr-1" />
                            Order All
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-auto bg-transparent"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteList(list.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>

                      {/* Items by Category */}
                      <div className="space-y-3">
                        {Object.entries(groupedItems).map(([category, items]) => (
                          <div key={category}>
                            <Badge className={`mb-2 ${categoryColors[category] || "bg-gray-100 text-gray-800"}`}>
                              {category} ({items.length})
                            </Badge>
                            <div className="space-y-1 ml-2">
                              {items.map((item) => (
                                <div key={item.id} className="flex items-center gap-2 text-sm py-1">
                                  <Checkbox
                                    checked={item.checked}
                                    onCheckedChange={() => toggleItemChecked(list.id, item.id)}
                                  />
                                  <span className={item.checked ? "line-through text-muted-foreground" : ""}>
                                    {item.name}
                                  </span>
                                  <span className="text-muted-foreground">({item.quantity})</span>
                                  {item.order_url && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 w-6 p-0 ml-auto"
                                      onClick={() => orderItem(item)}
                                    >
                                      <Truck className="h-3 w-3 text-green-600" />
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}

            <div className="text-center pt-4 border-t">
              <Link href="/grocery-list">
                <Button variant="outline" size="sm">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Create New Grocery List
                </Button>
              </Link>
              <div>
                <a href="https://vitavegeservices.com/product-category/grocery/" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Order Grocery
                  </Button>
                </a>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

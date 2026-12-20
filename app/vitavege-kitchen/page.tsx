"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ChefHat, Clock, Leaf, Phone, Star, Users, ShoppingCart, Plus, Minus, Trash2, ExternalLink, MessageCircle, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/contexts/cart-context"
import { createClient } from "@/lib/supabase/client"
import { toast } from "@/hooks/use-toast"

interface MenuVariant {
  id: string
  type: string
  name: string
  price: number
}

interface MenuItem {
  id: number
  name: string
  description: string
  price: string
  category: string
  image: string
  in_stock: boolean
  serving_size: string
  calories: string
  tags: string[]
  order_link: string | null
  order_type: "internal" | "external" | "call" | "whatsapp" | null
  external_order_url: string | null
  whatsapp_number: string | null
  phone_number: string | null
  inventory_item_id: string | null
  has_variants: boolean
  variants: MenuVariant[] | null
  base_price: number | null
}

export default function VitavegeKitchen() {
  const [activeCategory, setActiveCategory] = useState("all")
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [kitchenStore, setKitchenStore] = useState<any>(null)
  const { items, itemCount, subtotal, total, addItem, updateQuantity, removeItem, clearCart, setStore } = useCart()
  const [isCartOpen, setIsCartOpen] = useState(false)
  // Track selected variants per item with quantities - Record<itemId, Record<variantId, { variant, quantity }>>
  const [selectedVariants, setSelectedVariants] = useState<Record<number, Record<string, { variant: MenuVariant; quantity: number }>>>({})
  const [variantDialogItem, setVariantDialogItem] = useState<MenuItem | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch menu items
        const response = await fetch("/api/menu")
        const data = await response.json()
        if (Array.isArray(data)) {
          setMenuItems(data)
        }

        // Fetch the VitaVege Kitchen store
        const { data: store } = await supabase
          .from("stores")
          .select("*")
          .eq("slug", "vitavege-kitchen")
          .single()

        if (store) {
          setKitchenStore(store)
          setStore(store)
        }
      } catch (error) {
        console.error("Failed to fetch data:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [supabase, setStore])

  const filteredItems = isLoading
    ? []
    : activeCategory === "all"
      ? menuItems.filter((item) => item.category !== "future")
      : menuItems.filter((item) => item.category === activeCategory)

  const futureItems = menuItems.filter((item) => item.category === "future")

  // Parse price string to number
  const parsePrice = (priceStr: string): number => {
    if (!priceStr) return 0
    const cleaned = priceStr.replace(/[^0-9.]/g, "")
    return parseFloat(cleaned) || 0
  }

  // Get cart quantity for a menu item
  const getCartQuantity = (menuItemId: number): number => {
    const cartItem = items.find(i => i.item.menu_item_id === menuItemId)
    return cartItem?.quantity || 0
  }

  // Handle click on add to cart - show variant selector if item has variants
  const handleAddToCartClick = (item: MenuItem) => {
    if (item.has_variants && item.variants && item.variants.length > 0) {
      setVariantDialogItem(item)
    } else {
      handleAddToCart(item, [])
    }
  }

  // Add item to cart (for internal ordering) - accepts variant selections with quantities
  const handleAddToCart = async (item: MenuItem, variantSelectionsWithQty: Array<{ variant: MenuVariant; quantity: number }>) => {
    try {
      let invItem = null

      if (!item.inventory_item_id) {
        // If no inventory item, try to fetch it
        const { data } = await supabase
          .from("inventory_items")
          .select("*")
          .eq("menu_item_id", item.id)
          .single()
        invItem = data
      } else {
        const { data } = await supabase
          .from("inventory_items")
          .select("*")
          .eq("id", item.inventory_item_id)
          .single()
        invItem = data
      }

      if (invItem) {
        // Calculate price: base price + sum of all (variant prices * quantities)
        const basePrice = item.base_price || invItem.selling_price || parsePrice(item.price)
        const variantTotal = variantSelectionsWithQty.reduce((sum, v) => sum + (v.variant.price * v.quantity), 0)
        const finalPrice = basePrice + variantTotal

        // Create variant-specific cart item ID based on all selected variants and quantities
        const variantIds = variantSelectionsWithQty.map(v => `${v.variant.id}x${v.quantity}`).sort().join("-")
        const variantSuffix = variantIds ? `-${variantIds}` : ""

        // Build item name with all variant names and quantities
        const variantNames = variantSelectionsWithQty.map(v => v.quantity > 1 ? `${v.quantity}x ${v.variant.name}` : v.variant.name).join(", ")
        const itemName = variantNames
          ? `${item.name} (${variantNames})`
          : item.name

        // Flatten variants for order storage
        const flatVariants = variantSelectionsWithQty.map(v => ({ ...v.variant, quantity: v.quantity }))

        // Map selling_price to unit_price for cart compatibility
        const cartItem = {
          ...invItem,
          id: `${invItem.id}${variantSuffix}`,
          name: itemName,
          unit_price: finalPrice,
          selling_price: finalPrice,
          variants: flatVariants,
          base_price: basePrice
        }
        addItem(cartItem as any, 1)
        toast({ title: "Added to cart", description: `${itemName} added to your cart` })
        setVariantDialogItem(null)
        // Clear selections for this item
        setSelectedVariants(prev => ({ ...prev, [item.id]: {} }))
      } else {
        toast({
          title: "Cannot add to cart",
          description: "This item is not available for online ordering. Please try WhatsApp or call.",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("[v0] Error adding to cart:", error)
      toast({
        title: "Error",
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Get price display for item (considering base price + variants)
  const getDisplayPrice = (item: MenuItem): string => {
    const basePrice = item.base_price || parsePrice(item.price)
    if (item.has_variants && item.variants && item.variants.length > 0) {
      // Show "from GHS X" where X is base price
      return `From GHS ${basePrice.toFixed(2)}`
    }
    return item.price
  }

  // Calculate total price for selected variants with quantities
  const calculateSelectedPrice = (item: MenuItem): number => {
    const basePrice = item.base_price || parsePrice(item.price)
    const selections = selectedVariants[item.id] || {}
    const variantTotal = Object.values(selections).reduce((sum, v) => sum + (v.variant.price * v.quantity), 0)
    return basePrice + variantTotal
  }

  // Get order action based on order_type
  const getOrderAction = (item: MenuItem) => {
    const orderType = item.order_type || "internal"

    switch (orderType) {
      case "external":
        return {
          type: "link",
          href: item.external_order_url || item.order_link || "#",
          label: "Order Now",
          icon: ExternalLink
        }
      case "whatsapp":
        const whatsappNumber = item.whatsapp_number || "233548476938"
        const whatsappMessage = encodeURIComponent(`Hi! I'd like to order (how many) ${item.name}. My protein options (for each/for all) are (names,price). Contact Information: (add name), (add phone number) Delivery Info: (pickup/home delivery)`)
        return {
          type: "link",
          href: `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`,
          label: "Order via WhatsApp",
          icon: MessageCircle
        }
      case "call":
        return {
          type: "link",
          href: `tel:${item.phone_number || "233548476938"}`,
          label: "Call to Order",
          icon: Phone
        }
      case "internal":
      default:
        return {
          type: "cart",
          label: "Add to Cart",
          icon: Plus
        }
    }
  }

  // Calculate cart items for kitchen store only
  const kitchenCartItems = items.filter(i => i.item.store_id === kitchenStore?.id)
  const kitchenItemCount = kitchenCartItems.reduce((sum, i) => sum + i.quantity, 0)
  const kitchenSubtotal = kitchenCartItems.reduce((sum, i) => sum + ((i.item.unit_price || i.item.selling_price || 0) * i.quantity), 0)

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Floating Cart Button */}
      {kitchenItemCount > 0 && (
        <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
          <SheetTrigger asChild>
            <Button
              className="fixed bottom-24 right-4 z-50 h-14 w-14 rounded-full shadow-lg bg-green-600 hover:bg-green-700 md:bottom-8"
              size="icon"
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                {kitchenItemCount}
              </span>
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md flex flex-col">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Your Order
              </SheetTitle>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto py-4">
              {kitchenCartItems.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {kitchenCartItems.map((cartItem) => (
                    <div key={cartItem.item.id} className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                      {cartItem.item.image_url && (
                        <div className="relative w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                          <Image
                            src={cartItem.item.image_url || "/placeholder.svg"}
                            alt={cartItem.item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm truncate">{cartItem.item.name}</h4>
                        <p className="text-sm text-green-600 font-semibold">
                          GHS {((cartItem.item.unit_price || cartItem.item.selling_price || 0) * cartItem.quantity).toFixed(2)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 bg-transparent"
                            onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium">{cartItem.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 bg-transparent"
                            onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 ml-auto text-destructive hover:text-destructive"
                            onClick={() => removeItem(cartItem.item.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {kitchenCartItems.length > 0 && (
              <SheetFooter className="flex-col gap-4 sm:flex-col border-t pt-4">
                <div className="w-full space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>GHS {kitchenSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Delivery</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-green-600">GHS {kitchenSubtotal.toFixed(2)}</span>
                  </div>
                </div>
                <div className="w-full flex flex-col gap-2">
                  <Button
                    asChild
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <Link href="/shop/checkout">
                      Proceed to Checkout
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => clearCart()}
                  >
                    Clear Cart
                  </Button>
                </div>
              </SheetFooter>
            )}
          </SheetContent>
        </Sheet>
      )}

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-green-600 to-emerald-600 text-white py-16 sm:py-24">
        <div className="absolute inset-0 bg-[url('/kitchen-cooking.jpg')] bg-cover bg-center opacity-10"></div>
        <div className="container-responsive relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
              <ChefHat className="h-5 w-5" />
              <span className="text-sm font-medium">A Taste of Home</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">
              Vitavege <span className="text-green-200">Kitchen</span>
            </h1>
            <p className="text-lg sm:text-xl text-green-100 max-w-2xl mx-auto">
              Delicious plant-based meals prepared fresh and ready to enjoy. Wholesome stews, nourishing soups, and
              traditional meals - all made with love.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <div className="pt-6">
                <Button asChild size="lg" variant="secondary" className="bg-white text-green-700 hover:bg-green-50">
                  <Link href="https://www.instagram.com/vitavegekitchen/">Follow Us On Instagram</Link>
                </Button>
              </div>
              <div className="pt-6">
                <Button asChild size="lg" variant="secondary" className="bg-white text-green-700 hover:bg-green-50">
                  <Link href="https://www.youtube.com/@VitavegeKitchen">Subscribe To Our Youtube</Link>
                </Button>
              </div>
              <div className="pt-6">
                <Button asChild size="lg" variant="secondary" className="bg-white text-green-700 hover:bg-green-50">
                  <Link href="https://companion.vitavegehealth.org/shop/orders">View Order History</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section className="py-12 sm:py-16">
        <div className="container-responsive">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-green-800 mb-4">Our Menu</h2>
            <p className="text-base sm:text-lg text-green-600 max-w-2xl mx-auto">
              Browse our selection of nutritious meals made with fresh, whole ingredients
            </p>
          </div>

          {/* Category Tabs */}
          <Tabs defaultValue="all" className="w-full" onValueChange={setActiveCategory}>
            <div className="flex justify-center mb-8">
              <TabsList className="inline-flex flex-wrap justify-center gap-2 h-auto p-2 bg-green-100">
                <TabsTrigger value="all" className="px-4 py-2 text-sm sm:text-base">
                  All
                </TabsTrigger>
                <TabsTrigger value="dinner" className="px-4 py-2 text-sm sm:text-base">
                  Dinner
                </TabsTrigger>
                <TabsTrigger value="stews" className="px-4 py-2 text-sm sm:text-base">
                  Stews
                </TabsTrigger>
                <TabsTrigger value="soups" className="px-4 py-2 text-sm sm:text-base">
                  Soups
                </TabsTrigger>
                <TabsTrigger value="swallow" className="px-4 py-2 text-sm sm:text-base">
                  Sides
                </TabsTrigger>
                <TabsTrigger value="Snacks" className="px-4 py-2 text-sm sm:text-base">
                  Snacks
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value={activeCategory} className="space-y-8">
              {/* Menu Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                  // Loading Skeletons
                  Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden flex flex-col h-full">
                      <Skeleton className="w-full aspect-[4/3]" />
                      <CardHeader>
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full" />
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <Skeleton className="h-4 w-1/2" />
                      </CardContent>
                      <CardFooter>
                        <Skeleton className="h-10 w-full" />
                      </CardFooter>
                    </Card>
                  ))
                ) : filteredItems.length > 0 ? (
                  filteredItems.map((item) => {
                    const orderAction = getOrderAction(item)
                    const cartQty = getCartQuantity(item.id)

                    return (
                      <Card
                        key={item.id}
                        className="overflow-hidden hover:shadow-lg transition-shadow duration-300 group flex flex-col"
                      >
                        <div className="relative w-full aspect-[4/3] overflow-hidden">
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          {!item.in_stock && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                              <Badge variant="secondary" className="text-sm">
                                Out of Stock
                              </Badge>
                            </div>
                          )}
                          <div className="absolute top-3 right-3 flex gap-2 flex-wrap max-w-[70%] justify-end">
                            {item.tags?.slice(0, 2).map((tag: string) => (
                              <Badge key={tag} className="bg-green-600 hover:bg-green-700 text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          {cartQty > 0 && (
                            <div className="absolute top-3 left-3">
                              <Badge className="bg-green-600 text-white">
                                {cartQty} in cart
                              </Badge>
                            </div>
                          )}
                        </div>
                        <CardHeader className="flex-grow">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-lg sm:text-xl">{item.name}</CardTitle>
                            <div className="text-lg sm:text-xl font-bold text-green-600 whitespace-nowrap">
                              {getDisplayPrice(item)}
                            </div>
                          </div>
                          {item.has_variants && item.variants && item.variants.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {[...new Set(item.variants.map(v => v.type))].map(type => (
                                <Badge key={type} variant="outline" className="text-xs text-green-600 border-green-300">
                                  {type.replace("_", " ")}
                                </Badge>
                              ))}
                            </div>
                          )}
                          <CardDescription className="text-sm">{item.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-green-600">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>{item.serving_size}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Leaf className="h-4 w-4" />
                              <span>{item.calories}</span>
                            </div>
                            {item.order_link && (
                              <Link
                                href={item.order_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-green-700 hover:text-green-800 hover:underline ml-auto"
                              >
                                <ExternalLink className="h-3 w-3" />
                                <span>View Details</span>
                              </Link>
                            )}
                          </div>
                        </CardContent>
                        <CardFooter>
                          {orderAction.type === "link" ? (
                            <Button
                              asChild
                              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                              disabled={!item.in_stock}
                            >
                              {item.in_stock ? (
                                <Link href={orderAction.href} target="_blank" rel="noopener noreferrer">
                                  <orderAction.icon className="h-4 w-4 mr-2" />
                                  {orderAction.label}
                                </Link>
                              ) : (
                                <span>
                                  <Leaf className="h-4 w-4 mr-2" />
                                  Out of Stock
                                </span>
                              )}
                            </Button>
                          ) : cartQty > 0 ? (
                            <div className="w-full flex items-center gap-2">
                              {item.has_variants ? (
                                <>
                                  <Button
                                    variant="outline"
                                    className="flex-1 h-10 border-green-600 text-green-600 bg-transparent"
                                    onClick={() => handleAddToCartClick(item)}
                                    disabled={!item.in_stock}
                                  >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add More Options
                                  </Button>
                                  <div className="px-3 py-2 text-sm font-semibold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                    {cartQty} in cart
                                  </div>
                                </>
                              ) : (
                                <>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-10 w-10 border-green-600 text-green-600 bg-transparent"
                                    onClick={() => {
                                      const cartItem = items.find(i => i.item.menu_item_id === item.id)
                                      if (cartItem) updateQuantity(cartItem.item.id, cartQty - 1)
                                    }}
                                  >
                                    <Minus className="h-4 w-4" />
                                  </Button>
                                  <div className="flex-1 text-center font-semibold text-green-700 dark:text-green-400">
                                    {cartQty} in cart
                                  </div>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-10 w-10 border-green-600 text-green-600 bg-transparent"
                                    onClick={() => handleAddToCartClick(item)}
                                    disabled={!item.in_stock}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          ) : (
                            <Button
                              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                              disabled={!item.in_stock}
                              onClick={() => handleAddToCartClick(item)}
                            >
                              {item.in_stock ? (
                                <>
                                  <Plus className="h-4 w-4 mr-2" />
                                  {item.has_variants ? "Select Options" : "Add to Cart"}
                                </>
                              ) : (
                                <>
                                  <Leaf className="h-4 w-4 mr-2" />
                                  Out of Stock
                                </>
                              )}
                            </Button>
                          )}
                        </CardFooter>
                      </Card>
                    )
                  })
                ) : (
                  <div className="col-span-full text-center py-12">
                    <p className="text-green-600">No menu items found in this category.</p>
                  </div>
                )}
              </div>

              {/* Coming Soon Section */}
              {activeCategory === "all" && futureItems.length > 0 && (
                <div className="mt-12 pt-8 border-t border-green-200">
                  <h3 className="text-2xl font-bold text-green-800 mb-6 text-center">Coming Soon</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {futureItems.map((item) => (
                      <Card key={item.id} className="overflow-hidden opacity-75">
                        <div className="relative h-48 overflow-hidden">
                          <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Badge variant="secondary" className="text-base px-4 py-2">
                              Coming Soon
                            </Badge>
                          </div>
                        </div>
                        <CardHeader>
                          <CardTitle className="text-lg">{item.name}</CardTitle>
                          <CardDescription>{item.description}</CardDescription>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Info Banner */}
      <section className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-12">
        <div className="container-responsive">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Star className="h-6 w-6 fill-current" />
              <Star className="h-6 w-6 fill-current" />
              <Star className="h-6 w-6 fill-current" />
              <Star className="h-6 w-6 fill-current" />
              <Star className="h-6 w-6 fill-current" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold">Why Choose Vitavege Kitchen?</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 text-left sm:text-center">
              <div className="space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm mb-2">
                  <Leaf className="h-6 w-6" />
                </div>
                <h4 className="font-semibold text-lg">Crafted for Optimum Nutrition</h4>
                <p className="text-green-100 text-sm">
                  All our meals are made with whole, plant-based ingredients for optimal nutrition
                </p>
              </div>
              <div className="space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm mb-2">
                  <ChefHat className="h-6 w-6" />
                </div>
                <h4 className="font-semibold text-lg">Budget-Friendly</h4>
                <p className="text-green-100 text-sm">
                  You can get a healthy meal delivered to your door step no matter your budget
                </p>
              </div>
              <div className="space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm mb-2">
                  <Clock className="h-6 w-6" />
                </div>
                <h4 className="font-semibold text-lg">Ready When You Are</h4>
                <p className="text-green-100 text-sm">
                  Quick delivery and efficient preparation mean you can enjoy healthy meals without the wait
                </p>
              </div>
            </div>
            <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-center">
              {kitchenItemCount > 0 && (
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-green-700 hover:bg-green-50"
                  onClick={() => setIsCartOpen(true)}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  View Cart ({kitchenItemCount} items)
                </Button>
              )}
              <Button asChild size="lg" variant="secondary" className="bg-white text-green-700 hover:bg-green-50">
                <Link href="tel:5551234567">
                  <Phone className="h-5 w-5 mr-2" />
                  Call to Order Now
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Variant Selector Dialog */}
      <Dialog open={!!variantDialogItem} onOpenChange={(open) => !open && setVariantDialogItem(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-green-800 dark:text-green-400">{variantDialogItem?.name}</DialogTitle>
            <DialogDescription>
              Select your preferred options below. Base price: GHS {(variantDialogItem?.base_price || parsePrice(variantDialogItem?.price || "0")).toFixed(2)}
            </DialogDescription>
          </DialogHeader>

          {variantDialogItem && variantDialogItem.variants && (
            <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Tip banner */}
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 text-sm text-green-700 dark:text-green-300">
                <span className="font-medium">Tip:</span> You can add multiple quantities of each option using the + and - buttons.
              </div>
              {/* Group variants by type - user can add multiple of each variant */}
              {[...new Set(variantDialogItem.variants.map(v => v.type))].map(type => (
                <div key={type} className="border rounded-lg p-3 bg-muted/30 dark:bg-muted/10">
                  <Label className="text-sm font-semibold text-green-700 dark:text-green-400 capitalize mb-2 block">
                    {type.replace(/_/g, " ")}
                  </Label>
                  <div className="grid grid-cols-1 gap-2">
                    {variantDialogItem.variants
                      .filter(v => v.type === type)
                      .map(variant => {
                        const selection = selectedVariants[variantDialogItem.id]?.[variant.id]
                        const quantity = selection?.quantity || 0
                        return (
                          <div
                            key={variant.id}
                            className={`flex justify-between items-center py-2 px-3 rounded-lg transition-colors ${quantity > 0
                              ? "bg-green-100 dark:bg-green-900/30 border-2 border-green-500"
                              : "bg-background border border-border hover:bg-muted/50"
                              }`}
                          >
                            <div className="flex-1">
                              <span className="font-medium text-foreground">{variant.name}</span>
                              <span className="ml-2 text-green-600 dark:text-green-400 font-semibold">
                                +GHS {variant.price.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {quantity > 0 && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0 bg-transparent"
                                  onClick={() => {
                                    setSelectedVariants(prev => {
                                      const currentSelections = { ...(prev[variantDialogItem.id] || {}) }
                                      if (quantity <= 1) {
                                        delete currentSelections[variant.id]
                                      } else {
                                        currentSelections[variant.id] = { variant, quantity: quantity - 1 }
                                      }
                                      return { ...prev, [variantDialogItem.id]: currentSelections }
                                    })
                                  }}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                              )}
                              {quantity > 0 && (
                                <span className="w-6 text-center font-semibold text-foreground">{quantity}</span>
                              )}
                              <Button
                                type="button"
                                variant={quantity > 0 ? "outline" : "default"}
                                size="sm"
                                className={`h-8 ${quantity > 0 ? "w-8 p-0 bg-transparent" : "px-3"}`}
                                onClick={() => {
                                  setSelectedVariants(prev => {
                                    const currentSelections = { ...(prev[variantDialogItem.id] || {}) }
                                    currentSelections[variant.id] = { variant, quantity: quantity + 1 }
                                    return { ...prev, [variantDialogItem.id]: currentSelections }
                                  })
                                }}
                              >
                                {quantity > 0 ? <Plus className="h-4 w-4" /> : <><Plus className="h-4 w-4 mr-1" /> Add</>}
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              ))}

              {/* Price Summary */}
              <div className="border-t pt-3 mt-3 bg-background rounded-lg p-3">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Base price:</span>
                  <span>GHS {(variantDialogItem.base_price || parsePrice(variantDialogItem.price)).toFixed(2)}</span>
                </div>
                {Object.values(selectedVariants[variantDialogItem.id] || {}).map((v) => (
                  <div key={v.variant.id} className="flex justify-between text-sm text-green-600 dark:text-green-400">
                    <span>{v.quantity}x {v.variant.name}</span>
                    <span>+GHS {(v.variant.price * v.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-green-700 dark:text-green-400 mt-2 pt-2 border-t">
                  <span>Total:</span>
                  <span>GHS {calculateSelectedPrice(variantDialogItem).toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setVariantDialogItem(null)} className="bg-transparent">
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (variantDialogItem) {
                  const selections = Object.values(selectedVariants[variantDialogItem.id] || {})
                  handleAddToCart(variantDialogItem, selections)
                }
              }}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add to Cart - GHS {variantDialogItem ? calculateSelectedPrice(variantDialogItem).toFixed(2) : "0.00"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

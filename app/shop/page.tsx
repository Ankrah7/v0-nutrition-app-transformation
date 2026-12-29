"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "@/hooks/use-toast"
import Link from "next/link"
import { 
  Search, 
  Filter, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  Store, 
  MapPin, 
  Clock, 
  Truck, 
  Star,
  Leaf,
  Heart,
  ChevronRight,
  Package,
  Loader2,
  AlertCircle
} from "lucide-react"
import type { InventoryItem, Store as StoreType, PromoCode } from "@/types/ecommerce"
import { useCart, CartProvider } from "@/contexts/cart-context"
import { useSearchParams } from "next/navigation"
import Loading from "./loading"

const CATEGORIES = [
  "All",
  "Grains & Cereals",
  "Legumes & Beans",
  "Vegetables",
  "Fruits",
  "Nuts & Seeds",
  "Dairy Alternatives",
  "Protein Foods",
  "Beverages",
  "Snacks",
  "Prepared Meals"
]

function ShopContent() {
  const supabase = createClient()
  const { cart, items, itemCount, subtotal, deliveryFee, discount, total, store, isLoading: cartLoading, addItem, updateQuantity, removeItem, clearCart, setStore, setOrderType, setPromoCode } = useCart()
  const searchParams = useSearchParams()
  
  const [stores, setStores] = useState<StoreType[]>([])
  const [products, setProducts] = useState<InventoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [sortBy, setSortBy] = useState("name")
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null)
  const [promoCodeInput, setPromoCodeInput] = useState("")
  const [isApplyingPromo, setIsApplyingPromo] = useState(false)

  useEffect(() => {
    fetchStores()
  }, [])

  useEffect(() => {
    if (store) {
      fetchProducts()
    }
  }, [store, selectedCategory, sortBy])

  const fetchStores = async () => {
    const { data, error } = await supabase
      .from("stores")
      .select("*")
      .eq("is_active", true)
      .in("type", ["grocery", "hybrid"])
      .order("name")

    if (error) {
      toast({ title: "Unable to load grocery stores", description: "Please try again in a moment.", variant: "destructive" })
    }

    if (data && data.length > 0) {
      setStores(data)
      if (!store || !data.some((availableStore) => availableStore.id === store.id)) {
        setStore(data[0])
      }
    }
    setIsLoading(false)
  }

  const fetchProducts = async () => {
    if (!store) return

    let query = supabase
      .from("inventory_items")
      .select("*")
      .eq("store_id", store.id)
      .eq("is_available", true)
      .gt("quantity_in_stock", 0)

    if (selectedCategory !== "All") {
      query = query.eq("category", selectedCategory)
    }

    if (sortBy === "name") {
      query = query.order("name")
    } else if (sortBy === "price_low") {
      query = query.order("selling_price", { ascending: true })
    } else if (sortBy === "price_high") {
      query = query.order("selling_price", { ascending: false })
    } else if (sortBy === "popular") {
      query = query.order("is_featured", { ascending: false }).order("name")
    }

    const { data, error } = await query
    if (error) {
      toast({ title: "Unable to load grocery products", description: "Please try again in a moment.", variant: "destructive" })
      setProducts([])
      return
    }
    setProducts((data || []).map((item) => ({ ...item, unit_price: item.selling_price })))
  }

  const applyPromoCode = async () => {
    if (!promoCodeInput.trim()) return

    setIsApplyingPromo(true)
    try {
      const { data: promo, error } = await supabase
        .from("promo_codes")
        .select("*")
        .eq("code", promoCodeInput.toUpperCase())
        .eq("is_active", true)
        .gte("valid_until", new Date().toISOString())
        .lte("valid_from", new Date().toISOString())
        .single()

      if (error || !promo) {
        toast({ title: "Invalid Code", description: "This promo code is invalid or expired", variant: "destructive" })
        return
      }

      if (promo.usage_limit && promo.usage_count >= promo.usage_limit) {
        toast({ title: "Code Expired", description: "This promo code has reached its usage limit", variant: "destructive" })
        return
      }

      if (promo.min_order_amount && subtotal < promo.min_order_amount) {
        toast({ title: "Minimum Not Met", description: `Minimum order of GHS ${promo.min_order_amount} required`, variant: "destructive" })
        return
      }

      setPromoCode(promo)
      toast({ title: "Promo Applied!", description: promo.description || `${promo.discount_value}${promo.discount_type === "percentage" ? "%" : " GHS"} discount applied` })
    } catch (error) {
      toast({ title: "Error", description: "Failed to apply promo code", variant: "destructive" })
    } finally {
      setIsApplyingPromo(false)
    }
  }

  const filteredProducts = products.filter(product => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return product.name.toLowerCase().includes(query) ||
             product.description?.toLowerCase().includes(query) ||
             product.tags?.some(t => t.toLowerCase().includes(query))
    }
    return true
  })

  const getCartItemQuantity = (productId: string): number => {
    return items.find(i => i.item.id === productId)?.quantity || 0
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-2 rounded-xl">
                <Leaf className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl text-green-800">VitaVege Shop</h1>
                <p className="text-xs text-green-600">Healthy food for kids</p>
              </div>
            </Link>

            <div className="flex-1 max-w-xl hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Store Selector */}
              {stores.length > 1 && (
                <Select value={store?.id} onValueChange={(id) => setStore(stores.find(s => s.id === id)!)}>
                  <SelectTrigger className="w-[180px] hidden sm:flex">
                    <Store className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select store" />
                  </SelectTrigger>
                  <SelectContent>
                    {stores.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        <div className="flex items-center gap-2">
                          <span>{s.name}</span>
                          <Badge variant="outline" className="text-xs capitalize">{s.type}</Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {/* Cart Button */}
              <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="relative gap-2 bg-transparent">
                    <ShoppingCart className="h-5 w-5" />
                    <span className="hidden sm:inline">Cart</span>
                    {itemCount > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center bg-green-600">
                        {itemCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent className="w-full sm:max-w-lg">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5" />
                      Your Cart
                    </SheetTitle>
                    <SheetDescription>
                      {itemCount} item{itemCount !== 1 ? "s" : ""} from {store?.name}
                    </SheetDescription>
                  </SheetHeader>

                  {items.length > 0 ? (
                    <div className="flex flex-col h-full">
                      {/* Order Type */}
                      <div className="py-4">
                        <Label className="text-sm font-medium">Order Type</Label>
                        <RadioGroup
                          value={cart?.orderType ?? "pickup"}
                          onValueChange={(v) => setOrderType(v as any)}
                          className="flex gap-4 mt-2"
                        >
                          {store?.delivery_enabled && (
                            <div className="flex items-center gap-2">
                              <RadioGroupItem value="delivery" id="delivery" />
                              <Label htmlFor="delivery" className="flex items-center gap-1 cursor-pointer">
                                <Truck className="h-4 w-4" />
                                Delivery
                              </Label>
                            </div>
                          )}
                          {store?.pickup_enabled && (
                            <div className="flex items-center gap-2">
                              <RadioGroupItem value="pickup" id="pickup" />
                              <Label htmlFor="pickup" className="flex items-center gap-1 cursor-pointer">
                                <Package className="h-4 w-4" />
                                Pickup
                              </Label>
                            </div>
                          )}
                        </RadioGroup>
                      </div>

                      <Separator />

                      {/* Cart Items */}
                      <div className="flex-1 overflow-y-auto py-4 space-y-3">
                        {items.map((cartItem) => (
                          <div key={cartItem.item.id} className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                            <div className="flex-1">
                              <h4 className="font-medium">{cartItem.item.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                GHS {(cartItem.item.unit_price ?? cartItem.item.selling_price).toFixed(2)} / {cartItem.item.unit}
                              </p>
                              {cartItem.specialInstructions && (
                                <p className="text-xs text-amber-600 mt-1">{cartItem.specialInstructions}</p>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <p className="font-bold">GHS {((cartItem.item.unit_price ?? cartItem.item.selling_price) * cartItem.quantity).toFixed(2)}</p>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-7 w-7 bg-transparent"
                                  onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity - 1)}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <span className="w-8 text-center font-medium">{cartItem.quantity}</span>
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
                                  className="h-7 w-7 text-red-500"
                                  onClick={() => removeItem(cartItem.item.id)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Promo Code */}
                      <div className="py-4">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Promo code"
                            value={promoCodeInput}
                            onChange={(e) => setPromoCodeInput(e.target.value)}
                            className="flex-1"
                          />
                          <Button onClick={applyPromoCode} disabled={isApplyingPromo} variant="outline">
                            {isApplyingPromo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                          </Button>
                        </div>
                        {cart?.promoCode && (
                          <div className="mt-2 p-2 bg-green-50 rounded-lg flex items-center justify-between">
                            <span className="text-sm text-green-700">{cart?.promoCode?.code} applied</span>
                            <Button variant="ghost" size="sm" onClick={() => setPromoCode(undefined)} className="text-red-500 h-auto py-1">
                              Remove
                            </Button>
                          </div>
                        )}
                      </div>

                      <Separator />

                      {/* Summary */}
                      <div className="py-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal</span>
                          <span>GHS {subtotal.toFixed(2)}</span>
                        </div>
                        {cart?.orderType === "delivery" && (
                          <div className="flex justify-between text-sm">
                            <span>Delivery Fee</span>
                            <span>{deliveryFee === 0 ? <span className="text-green-600">Free</span> : `GHS ${deliveryFee.toFixed(2)}`}</span>
                          </div>
                        )}
                        {discount > 0 && (
                          <div className="flex justify-between text-sm text-green-600">
                            <span>Discount</span>
                            <span>-GHS {discount.toFixed(2)}</span>
                          </div>
                        )}
                        <Separator />
                        <div className="flex justify-between font-bold text-lg">
                          <span>Total</span>
                          <span>GHS {total.toFixed(2)}</span>
                        </div>
                        {store?.min_order_amount && subtotal < store.min_order_amount && (
                          <div className="flex items-center gap-2 text-amber-600 text-sm">
                            <AlertCircle className="h-4 w-4" />
                            Minimum order: GHS {store.min_order_amount}
                          </div>
                        )}
                      </div>

                      <SheetFooter>
                        <div className="w-full space-y-2">
                          <Button 
                            className="w-full gap-2 bg-green-600 hover:bg-green-700" 
                            size="lg"
                            disabled={store?.min_order_amount ? subtotal < store.min_order_amount : false}
                            asChild
                          >
                            <Link href="/checkout">
                              Proceed to Checkout
                              <ChevronRight className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="outline" className="w-full bg-transparent" onClick={clearCart}>
                            Clear Cart
                          </Button>
                        </div>
                      </SheetFooter>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[50vh]">
                      <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
                      <h3 className="font-medium text-lg">Your cart is empty</h3>
                      <p className="text-muted-foreground mb-4">Add some healthy items to get started</p>
                      <Button onClick={() => setIsCartOpen(false)}>Continue Shopping</Button>
                    </div>
                  )}
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="mt-4 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Store Info */}
        {store && (
          <Card className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardContent className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-xl text-green-800">{store.name}</h2>
                  <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-green-700">
                    {store.city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {store.city}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Open Now
                    </span>
                    {store.delivery_enabled && (
                      <span className="flex items-center gap-1">
                        <Truck className="h-4 w-4" />
                        Delivery: GHS {store.delivery_fee}
                      </span>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className="capitalize bg-white">{store.type}</Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Categories & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 overflow-x-auto">
            <div className="flex gap-2 pb-2">
              {CATEGORIES.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={selectedCategory === category ? "bg-green-600 hover:bg-green-700" : ""}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name (A-Z)</SelectItem>
              <SelectItem value="price_low">Price: Low to High</SelectItem>
              <SelectItem value="price_high">Price: High to Low</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-medium text-lg">{store ? "No products found" : "No grocery store is available yet"}</h3>
            <p className="text-muted-foreground">
              {store ? "Try adjusting your search or filters" : "Please check back soon for fresh grocery products."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => {
              const cartQty = getCartItemQuantity(product.id)
              return (
                <Card key={product.id} className="group overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-square bg-gradient-to-br from-green-100 to-emerald-100 relative">
                    {product.image_url ? (
                      <img src={product.image_url || "/placeholder.svg"} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Leaf className="h-12 w-12 text-green-300" />
                      </div>
                    )}
                    {product.is_featured && (
                      <Badge className="absolute top-2 left-2 bg-amber-500">
                        <Star className="h-3 w-3 mr-1" />
                        Featured
                      </Badge>
                    )}
                    {product.quantity_in_stock <= product.reorder_level && (
                      <Badge variant="destructive" className="absolute top-2 right-2">
                        Low Stock
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                    <h3 className="font-medium line-clamp-2 min-h-[2.5rem]">{product.name}</h3>
                    <div className="flex items-center justify-between mt-2">
                      <div>
                        <p className="font-bold text-green-700">GHS {product.selling_price.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">per {product.unit}</p>
                      </div>
                      {cartQty > 0 ? (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => updateQuantity(product.id, cartQty - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-6 text-center font-medium">{cartQty}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 bg-transparent"
                            onClick={() => addItem(product)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          className="gap-1 bg-green-600 hover:bg-green-700"
                          onClick={() => addItem(product)}
                        >
                          <Plus className="h-4 w-4" />
                          Add
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>

      {/* Floating Cart Button (Mobile) */}
      {itemCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 md:hidden">
          <Button
            className="w-full gap-2 shadow-lg bg-green-600 hover:bg-green-700"
            size="lg"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingCart className="h-5 w-5" />
            View Cart ({itemCount} items) - GHS {total.toFixed(2)}
          </Button>
        </div>
      )}
    </div>
  )
}

export default function ShopPage() {
  return (
    <CartProvider>
      <ShopContent />
    </CartProvider>
  )
}

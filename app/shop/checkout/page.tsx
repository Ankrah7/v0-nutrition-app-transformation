"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase/client"
import { useCart } from "@/contexts/cart-context"
import {
  ArrowLeft,
  CreditCard,
  Smartphone,
  Banknote,
  Truck,
  MapPin,
  Clock,
  ShieldCheck,
  Loader2,
  CheckCircle,
  Package,
} from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { OrderingMethodSelector } from "@/components/ordering-method-selector"

type PaymentMethod = "card" | "mobile_money" | "cash_on_delivery"
type DeliveryMethod = "delivery" | "pickup"

interface DeliveryAddress {
  fullName: string
  phone: string
  email: string
  address: string
  city: string
  region: string
  hostel: string
  roomNumber: string
  notes: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const supabase = createClient()
  const { items, subtotal, clearCart, isLoading } = useCart()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [orderNumber, setOrderNumber] = useState("")
  const [orderData, setOrderData] = useState<any>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("mobile_money")
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("delivery")
  const [orderingMethod, setOrderingMethod] = useState<string>("cart")
  const [promoCode, setPromoCode] = useState("")
  const [promoDiscount, setPromoDiscount] = useState(0)
  const [deliveryFee, setDeliveryFee] = useState(15)
  const [address, setAddress] = useState<DeliveryAddress>({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "Kumasi",
    region: "Ashanti Region",
    hostel: "",
    roomNumber: "",
    notes: "",
  })

  const total = subtotal - promoDiscount + (deliveryMethod === "delivery" ? deliveryFee : 0)

  useEffect(() => {
    const loadUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Load both profile and preferences
        const [profileResult, prefsResult] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).single(),
          supabase.from("user_preferences").select("*").eq("user_id", user.id).single()
        ])

        const profile = profileResult.data
        const prefs = prefsResult.data as any

        // First set from profile
        let newAddress: DeliveryAddress = {
          fullName: profile?.full_name || "",
          email: user.email || "",
          phone: "",
          address: "",
          city: "",
          region: "",
          notes: "",
        }

        // Override with saved delivery preferences if available
        if (prefs) {
          newAddress = {
            fullName: prefs.delivery_full_name || profile?.full_name || "",
            phone: prefs.delivery_phone || "",
            email: prefs.delivery_email || user.email || "",
            address: prefs.delivery_address || "",
            city: prefs.delivery_city || "",
            region: prefs.delivery_region || "",
            notes: prefs.delivery_notes || "",
          }

          // Set preferred payment and delivery methods
          if (prefs.preferred_payment_method) {
            setPaymentMethod(prefs.preferred_payment_method as PaymentMethod)
          }
          if (prefs.preferred_delivery_method) {
            setDeliveryMethod(prefs.preferred_delivery_method as DeliveryMethod)
          }
          if (prefs.preferred_ordering_method) {
            setOrderingMethod(prefs.preferred_ordering_method)
          }
        }

        setAddress(newAddress)
      }
    }
    loadUserData()
  }, [supabase])

  const applyPromoCode = async () => {
    if (!promoCode.trim()) return

    const { data: promo } = await supabase
      .from("promo_codes")
      .select("*")
      .eq("code", promoCode.toUpperCase())
      .eq("is_active", true)
      .single()

    if (promo) {
      if (promo.min_order_amount && subtotal < promo.min_order_amount) {
        toast({
          title: "Minimum order not met",
          description: `This promo requires a minimum order of GHS ${promo.min_order_amount}`,
          variant: "destructive",
        })
        return
      }

      let discount = 0
      if (promo.discount_type === "percentage") {
        discount = (subtotal * promo.discount_value) / 100
        if (promo.max_discount && discount > promo.max_discount) {
          discount = promo.max_discount
        }
      } else {
        discount = promo.discount_value
      }

      setPromoDiscount(discount)
      toast({
        title: "Promo code applied!",
        description: `You saved GHS ${discount.toFixed(2)}`,
      })
    } else {
      toast({
        title: "Invalid promo code",
        description: "This promo code is not valid or has expired",
        variant: "destructive",
      })
    }
  }

  const handleSubmitOrder = async () => {
      if (!address.fullName || !address.phone || !address.hostel || !address.roomNumber) {
      toast({
        title: "Missing information",
        description: "Please fill in your name and phone number",
        variant: "destructive",
      })
      return
    }

    if (deliveryMethod === "delivery" && !address.address) {
      toast({
        title: "Missing address",
        description: "Please provide a delivery address",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      // Generate unique order number
      const timestamp = Date.now()
      const random = Math.random().toString(36).substring(2, 8).toUpperCase()
      const orderNumber = `ORD-${timestamp}-${random}`

      // Create order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          order_number: orderNumber,
          user_id: user?.id || null,
          store_id: items[0]?.item.store_id || null,
          status: "pending",
          order_type: items.some(i => i.item.menu_item_id) ? "restaurant" : "grocery",
          subtotal,
          discount_amount: promoDiscount,
          delivery_fee: deliveryMethod === "delivery" ? deliveryFee : 0,
          total_amount: total,
          payment_method: paymentMethod,
          ordering_method: orderingMethod,
          payment_status: "pending",
          delivery_address: deliveryMethod === "delivery" ? JSON.stringify(address) : null,
          customer_name: address.fullName,
          customer_phone: address.phone,
          customer_email: address.email,
          notes: address.notes,
          metadata: {
            hostel: address.hostel,
            roomNumber: address.roomNumber,
          },
          promo_code: promoCode || null,
        })
        .select()
        .single()

      if (orderError) {
        console.error("[v0] Order creation failed:", orderError)
        throw orderError
      }

      console.log("[v0] Order created successfully:", order?.id)

      // Create order items
      const orderItems = items.map(cartItem => {
        // Check if item has variant info (supports both single variant and multiple variants)
        const variants = (cartItem.item as any).variants as Array<{ id: string, type: string, name: string, price: number }> | undefined
        const singleVariant = (cartItem.item as any).variant
        const basePrice = (cartItem.item as any).base_price

        // Build options object with variant details
        let options: any = null
        if (variants && variants.length > 0) {
          // Multiple variants selected
          options = {
            base_price: basePrice,
            variants: variants.map(v => ({
              variant_id: v.id,
              variant_type: v.type,
              variant_name: v.name,
              variant_price: v.price
            }))
          }
        } else if (singleVariant) {
          // Legacy single variant support
          options = {
            variant_id: singleVariant.id,
            variant_type: singleVariant.type,
            variant_name: singleVariant.name,
            variant_price: singleVariant.price
          }
        }

        // Extract the original inventory item ID (remove variant suffixes if present)
        // UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx (36 chars with dashes)
        const itemIdStr = String(cartItem.item.id)
        const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(itemIdStr)
        let inventoryItemId: string | null = null

        if (isValidUUID) {
          inventoryItemId = itemIdStr
        } else if (itemIdStr.includes("-")) {
          // Extract the first UUID from a compound ID like "uuid-variantId1-variantId2"
          const uuidMatch = itemIdStr.match(/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i)
          inventoryItemId = uuidMatch ? uuidMatch[1] : null
        }

        return {
          order_id: order.id,
          inventory_item_id: inventoryItemId,
          menu_item_id: cartItem.item.menu_item_id || null,
          product_id: cartItem.item.product_id || null,
          name: cartItem.item.name, // Already includes variant names if applicable
          quantity: cartItem.quantity,
          unit_price: cartItem.item.unit_price || cartItem.item.selling_price || 0,
          total_price: (cartItem.item.unit_price || cartItem.item.selling_price || 0) * cartItem.quantity,
          special_instructions: cartItem.specialInstructions || null,
          options: options,
        }
      })

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems)

      if (itemsError) {
        console.error("[v0] Order items insertion failed:", itemsError)
        throw itemsError
      }

      console.log("[v0] Order items created successfully")

      // Create delivery tracking if delivery
      if (deliveryMethod === "delivery") {
        await supabase.from("delivery_tracking").insert({
          order_id: order.id,
          status: "pending",
          delivery_address: address,
          estimated_delivery_time: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        })
      }

      // Handle payment based on method
      if (paymentMethod === "cash_on_delivery") {
        // COD - order confirmed immediately
        await supabase.from("orders").update({ status: "confirmed" }).eq("id", order.id)

        // Send notification
        const orderMessage = `VitaVege: Your order #${order.order_number} has been confirmed! Total: GHS ${total.toFixed(2)}. Payment on delivery. Thank you!`

        if (user?.id) {
          await supabase.from("order_notifications").insert({
            order_id: order.id,
            user_id: user.id,
            type: "order_placed",
            title: "Order Confirmed!",
            message: orderMessage,
            channel: "sms",
            status: "pending"
          })
        }

        // Send SMS notification via Hubtel
        if (address.phone) {
          try {
            await fetch("/api/sms/hubtel", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                to: address.phone,
                message: orderMessage,
                from: "VitaVege"
              })
            })
          } catch (smsError) {
            console.error("[SMS] Failed to send order confirmation:", smsError)
          }
        }

        setOrderNumber(order.order_number)
        setOrderData({
          id: order.id,
          total: total,
          items: items,
          deliveryMethod: deliveryMethod,
          paymentMethod: paymentMethod,
          paymentStatus: "pending",
          orderingMethod: orderingMethod,
          createdAt: new Date().toLocaleDateString()
        })
        setOrderComplete(true)
        clearCart()
        console.log("[v0] Order completed successfully:", order.order_number)
      } else {
        // Card or Mobile Money - redirect to Paystack
        const paymentResponse = await fetch("/api/payments/paystack/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            amount: total,
            email: address.email || user?.email || "customer@vitavege.com",
            phone: address.phone,
            paymentMethod
          })
        })

        const paymentData = await paymentResponse.json()

        if (!paymentResponse.ok || !paymentData.success) {
          throw new Error(paymentData.error || "Payment initialization failed")
        }

        // Redirect to Paystack payment page
        window.location.href = paymentData.authorization_url
      }

    } catch (error) {
      console.error("[v0] Order submission error:", error)

      // Log more details for debugging
      if (error instanceof Error) {
        console.error("[v0] Error message:", error.message)
        console.error("[v0] Error stack:", error.stack)
      }

      toast({
        title: "Order failed",
        description: error instanceof Error ? error.message : "There was an error placing your order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-2xl"
        >
          <Card className="w-full">
            <CardContent className="pt-8">
              {/* Success Header */}
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
                <p className="text-muted-foreground text-lg">
                  Thank you for your order. We&apos;ll notify you when it&apos;s on its way.
                </p>
              </div>

              <Separator className="my-6" />

              {/* Order Number */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-muted-foreground mb-1">Order Number</p>
                <p className="text-2xl font-bold text-green-600">{orderNumber}</p>
              </div>

              {/* Order Details Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Order Date</p>
                  <p className="font-semibold text-gray-900">{orderData?.createdAt}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Delivery Method</p>
                  <p className="font-semibold text-gray-900 capitalize">
                    {orderData?.deliveryMethod === "delivery" ? "Home Delivery" : "Pickup"}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Payment Method</p>
                  <p className="font-semibold text-gray-900 capitalize">
                    {orderData?.paymentMethod === "mobile_money" ? "Mobile Money" : orderData?.paymentMethod === "card" ? "Card" : "Cash"}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Ordering Method</p>
                  <p className="font-semibold text-gray-900 capitalize">
                    {orderData?.orderingMethod === "cart" ? "🛒 Cart" : orderData?.orderingMethod === "whatsapp" ? "📱 WhatsApp" : orderData?.orderingMethod}
                  </p>
                </div>
              </div>

              {/* Order Items Summary */}
              {orderData?.items && orderData.items.length > 0 && (
                <>
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Order Items ({orderData.items.length})</h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {orderData.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-sm py-2 border-b">
                          <div>
                            <p className="font-medium text-gray-900">{item.item?.name || item.item?.title}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <p className="font-medium text-gray-900">GHS {(item.quantity * (item.item?.price || 0)).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Separator className="my-4" />
                </>
              )}

              {/* Order Total */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">Subtotal</span>
                  <span className="font-medium">GHS {subtotal.toFixed(2)}</span>
                </div>
                {orderData?.deliveryMethod === "delivery" && (
                  <div className="flex justify-between items-center mb-2 text-sm">
                    <span className="text-gray-700">Delivery Fee</span>
                    <span className="font-medium">GHS {deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                {promoDiscount > 0 && (
                  <div className="flex justify-between items-center mb-2 text-sm text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">-GHS {promoDiscount.toFixed(2)}</span>
                  </div>
                )}
                <Separator className="my-2" />
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Total Amount</span>
                  <span className="text-2xl font-bold text-green-600">GHS {orderData?.total?.toFixed(2)}</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className="mb-6">
                <Badge className="w-full py-2 text-center justify-center bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                  <Clock className="w-4 h-4 mr-2" />
                  Payment Status: Pending
                </Badge>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Link href="/shop/orders">
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    <Package className="w-4 h-4 mr-2" />
                    Track Order
                  </Button>
                </Link>
                <Link href="/shop">
                  <Button variant="outline" className="w-full bg-transparent">
                    Continue Shopping
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-6">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-xl font-semibold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">Add some items to checkout</p>
            <Link href="/shop">
              <Button className="bg-green-600 hover:bg-green-700">Browse Products</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Ordering Method */}
        <OrderingMethodSelector
          value={orderingMethod}
          onChange={setOrderingMethod}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Link href="/shop" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Shop
        </Link>

        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={address.fullName}
                      onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                      placeholder="Your Name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      placeholder="0XX XXX XXXX"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={address.email}
                    onChange={(e) => setAddress({ ...address, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Delivery Method */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Delivery Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={deliveryMethod} onValueChange={(v) => setDeliveryMethod(v as DeliveryMethod)}>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <label
                      className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${deliveryMethod === "delivery" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      <RadioGroupItem value="delivery" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Truck className="w-5 h-5 text-green-600" />
                          <span className="font-medium">Home Delivery</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">Delivered to your doorstep</p>
                        <Badge variant="secondary" className="mt-2">GHS {deliveryFee}</Badge>
                      </div>
                    </label>
                    <label
                      className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${deliveryMethod === "pickup" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      <RadioGroupItem value="pickup" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-5 h-5 text-green-600" />
                          <span className="font-medium">KATH Delivery</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">Free Delivery to KATH Clinical Students' Hostel and Doctor's Flat</p>
                        <Badge variant="secondary" className="mt-2">Free</Badge>
                      </div>
                    </label>
                  </div>
                </RadioGroup>

                {(deliveryMethod === "delivery" || deliveryMethod === "pickup") && (
                  <div className="mt-6 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="hostel">Hostel Name</Label>
                        <Input
                          id="hostel"
                          value={address.hostel}
                          onChange={(e) => setAddress({ ...address, hostel: e.target.value })}
                          placeholder="e.g., Clinical Students' Hostel"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="roomNumber">Room Number</Label>
                        <Input
                          id="roomNumber"
                          value={address.roomNumber}
                          onChange={(e) => setAddress({ ...address, roomNumber: e.target.value })}
                          placeholder="e.g., B-205"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="address">Street Address (Optional)</Label>
                      <Input
                        id="address"
                        value={address.address}
                        onChange={(e) => setAddress({ ...address, address: e.target.value })}
                        placeholder="Additional location details"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={address.city}
                          onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="region">Region</Label>
                        <Input
                          id="region"
                          value={address.region}
                          onChange={(e) => setAddress({ ...address, region: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="notes">Delivery Notes</Label>
                      <Textarea
                        id="notes"
                        value={address.notes}
                        onChange={(e) => setAddress({ ...address, notes: e.target.value })}
                        placeholder="Additional instructions for delivery"
                        rows={2}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}>
                  <div className="space-y-3">
                    <label
                      className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${paymentMethod === "mobile_money" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      <RadioGroupItem value="mobile_money" />
                      <Smartphone className="w-5 h-5 text-yellow-600" />
                      <div className="flex-1">
                        <span className="font-medium">Mobile Money</span>
                        <p className="text-sm text-muted-foreground">MTN MoMo, Vodafone Cash, AirtelTigo Money</p>
                      </div>
                      <Badge className="bg-yellow-100 text-yellow-800">Popular</Badge>
                    </label>
                    <label
                      className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${paymentMethod === "card" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      <RadioGroupItem value="card" />
                      <CreditCard className="w-5 h-5 text-green-600" />
                      <div className="flex-1">
                        <span className="font-medium">Credit/Debit Card</span>
                        <p className="text-sm text-muted-foreground">Visa, Mastercard</p>
                      </div>
                    </label>
                    <label
                      className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${paymentMethod === "cash_on_delivery" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      <RadioGroupItem value="cash_on_delivery" />
                      <Banknote className="w-5 h-5 text-green-600" />
                      <div className="flex-1">
                        <span className="font-medium">Cash on Delivery</span>
                        <p className="text-sm text-muted-foreground">Pay when you receive</p>
                      </div>
                    </label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">Order Summary</CardTitle>
                <CardDescription>{items.length} item(s)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {items.map((cartItem) => (
                    <div key={cartItem.item.id} className="flex gap-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-lg">
                        {cartItem.item.name?.charAt(0) || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{cartItem.item.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {cartItem.quantity}</p>
                      </div>
                      <p className="font-medium text-sm">GHS {((cartItem.item.unit_price || cartItem.item.selling_price || 0) * cartItem.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Promo Code */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Promo code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button variant="outline" onClick={applyPromoCode} className="bg-transparent">
                    Apply
                  </Button>
                </div>

                <Separator />

                {/* Order Method Summary */}
                <div className="bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-lg p-3 space-y-2">
                  <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-100">ORDER METHOD</p>
                  <p className="text-sm font-medium text-foreground capitalize">
                    {orderingMethod === "cart" && "🛒 Shopping Cart"}
                    {orderingMethod === "whatsapp" && "📱 WhatsApp"}
                    {orderingMethod === "email" && "📧 Email"}
                    {orderingMethod === "phone" && "☎️ Phone Call"}
                    {orderingMethod === "in_person" && "📍 In-Person"}
                  </p>
                </div>

                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>GHS {subtotal.toFixed(2)}</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-GHS {promoDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>{deliveryMethod === "delivery" ? `GHS ${deliveryFee.toFixed(2)}` : "Free"}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-green-600">GHS {total.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  onClick={handleSubmitOrder}
                  disabled={isSubmitting}
                  className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5 mr-2" />
                      Place Order
                    </>
                  )}
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Secure checkout</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

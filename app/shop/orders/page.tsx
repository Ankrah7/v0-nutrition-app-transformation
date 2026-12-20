"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { createClient } from "@/lib/supabase/client"
import { toast } from "@/hooks/use-toast"
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  MapPin,
  ChefHat,
  ArrowLeft,
  RefreshCw,
  Phone,
  MessageSquare,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

interface Order {
  id: string
  order_number: string
  status: string
  order_type: string
  total_amount: number
  subtotal: number
  delivery_fee: number
  payment_status: string
  delivery_address: any
  customer_name: string
  customer_phone: string
  created_at: string
  estimated_delivery_time: string | null
  order_items: OrderItem[]
  delivery_tracking: DeliveryTracking | null
}

interface OrderItem {
  id: string
  name: string
  quantity: number
  unit_price: number
  total_price: number
  options?: {
    base_price?: number
    variants?: Array<{
      variant_id?: string
      variant_type?: string
      variant_name?: string
      variant_price?: number
    }>
    // Legacy single variant support
    variant_id?: string
    variant_type?: string
    variant_name?: string
    variant_price?: number
  }
}

interface DeliveryTracking {
  id: string
  status: string
  driver_name: string | null
  driver_phone: string | null
  current_location: any
  estimated_delivery_time: string | null
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-800", icon: CheckCircle },
  preparing: { label: "Preparing", color: "bg-orange-100 text-orange-800", icon: ChefHat },
  ready: { label: "Ready", color: "bg-purple-100 text-purple-800", icon: Package },
  out_for_delivery: { label: "On the Way", color: "bg-indigo-100 text-indigo-800", icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-800", icon: CheckCircle },
  completed: { label: "Completed", color: "bg-green-100 text-green-800", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800", icon: XCircle },
}

export default function OrdersPage() {
  const supabase = createClient()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("active")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" })
      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || "Failed to cancel order")
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "cancelled" } : o)),
      )
      setSelectedOrder((prev) =>
        prev && prev.id === orderId ? { ...prev, status: "cancelled" } : prev,
      )

      toast({
        title: "Order Cancelled",
        description: "Your order has been cancelled successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to cancel order",
        variant: "destructive",
      })
    } finally {
      setCancellingId(null)
    }
  }

  // Handle payment callback from URL
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const paymentStatus = params.get("payment")
      const reference = params.get("reference")
      const trxref = params.get("trxref")
      
      if (paymentStatus === "success" || reference || trxref) {
        toast({
          title: "Payment Successful!",
          description: "Your payment has been processed. Your order is being prepared.",
        })
        // Clear the URL params
        window.history.replaceState({}, document.title, window.location.pathname)
      } else if (paymentStatus === "cancelled") {
        toast({
          title: "Payment Cancelled",
          description: "Your payment was cancelled. You can try again or pay on delivery.",
          variant: "destructive"
        })
        window.history.replaceState({}, document.title, window.location.pathname)
      }
    }
  }, [])

  useEffect(() => {
    fetchOrders()

    // Subscribe to order updates
    const channel = supabase
      .channel("order-updates")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        (payload) => {
          setOrders((prev) =>
            prev.map((order) =>
              order.id === payload.new.id ? { ...order, ...payload.new } : order
            )
          )
          toast({
            title: "Order Updated",
            description: `Order #${payload.new.order_number} status changed to ${payload.new.status}`,
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (*),
          delivery_tracking (*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) throw error

      const ordersWithTracking = data?.map((order) => ({
        ...order,
        delivery_tracking: order.delivery_tracking?.[0] || null,
      })) || []

      setOrders(ordersWithTracking)
    } catch (error) {
      console.error("Error fetching orders:", error)
      toast({
        title: "Error",
        description: "Failed to load orders",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const activeOrders = orders.filter((o) =>
    ["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(o.status)
  )
  const completedOrders = orders.filter((o) =>
    ["delivered", "completed", "cancelled"].includes(o.status)
  )

  const renderOrderCard = (order: Order) => {
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
    const StatusIcon = statusConfig.icon

    return (
      <Card
        key={order.id}
        className={`cursor-pointer transition-all hover:shadow-md ${
          selectedOrder?.id === order.id ? "ring-2 ring-green-500" : ""
        }`}
        onClick={() => setSelectedOrder(order)}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-lg">#{order.order_number}</span>
                <Badge className={statusConfig.color}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {statusConfig.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
              </p>
              <div className="flex items-center gap-4 mt-2 text-sm">
                <span className="flex items-center gap-1">
                  <Package className="w-4 h-4 text-muted-foreground" />
                  {order.order_items?.length || 0} items
                </span>
                <span className="flex items-center gap-1">
                  {order.delivery_method === "delivery" ? (
                    <Truck className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                  )}
                  {order.delivery_method === "delivery" ? "Delivery" : "Pickup"}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg text-green-600">GHS {(order.total_amount || 0).toFixed(2)}</p>
              <Badge
                variant="outline"
                className={
                  order.payment_status === "paid"
                    ? "text-green-600 border-green-200"
                    : "text-yellow-600 border-yellow-200"
                }
              >
                {order.payment_status === "paid" ? "Paid" : "Pending"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const renderOrderDetails = (order: Order) => {
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
    const StatusIcon = statusConfig.icon

    const statusSteps = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"]
    const currentStepIndex = statusSteps.indexOf(order.status)

    return (
      <Card className="sticky top-4">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Order #{order.order_number}</CardTitle>
              <CardDescription>
                {new Date(order.created_at).toLocaleDateString("en-GB", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </CardDescription>
            </div>
            <Badge className={`${statusConfig.color} text-sm px-3 py-1`}>
              <StatusIcon className="w-4 h-4 mr-1" />
              {statusConfig.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Order Progress */}
          {order.status !== "cancelled" && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Order Progress</h4>
              <div className="flex items-center justify-between">
                {statusSteps.slice(0, -1).map((step, index) => {
                  const isCompleted = index <= currentStepIndex
                  const isCurrent = index === currentStepIndex
                  return (
                    <div key={step} className="flex flex-col items-center flex-1">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                          isCompleted
                            ? "bg-green-500 text-white"
                            : "bg-gray-100 text-gray-400"
                        } ${isCurrent ? "ring-2 ring-green-300 ring-offset-2" : ""}`}
                      >
                        {isCompleted ? <CheckCircle className="w-4 h-4" /> : index + 1}
                      </div>
                      <span className="text-xs mt-1 text-center hidden sm:block">
                        {STATUS_CONFIG[step]?.label || step}
                      </span>
                      {index < statusSteps.length - 2 && (
                        <div
                          className={`h-0.5 w-full mt-4 absolute ${
                            index < currentStepIndex ? "bg-green-500" : "bg-gray-200"
                          }`}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Driver Info */}
          {order.delivery_tracking?.driver_name && order.status === "out_for_delivery" && (
            <div className="bg-blue-50 rounded-xl p-4">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                Your Delivery Driver
              </h4>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{order.delivery_tracking.driver_name}</p>
                  <p className="text-sm text-muted-foreground">On the way to you</p>
                </div>
                <div className="flex gap-2">
                  {order.delivery_tracking.driver_phone && (
                    <a href={`tel:${order.delivery_tracking.driver_phone}`}>
                      <Button size="sm" variant="outline" className="bg-transparent">
                        <Phone className="w-4 h-4" />
                      </Button>
                    </a>
                  )}
                  <Button size="sm" variant="outline" className="bg-transparent">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Delivery Address */}
          {order.delivery_method === "delivery" && order.delivery_address && (
            <div>
              <h4 className="font-medium text-sm text-muted-foreground mb-2">Delivery Address</h4>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="font-medium">{order.customer_name}</p>
                <p className="text-sm text-muted-foreground">
                  {order.delivery_address.address}, {order.delivery_address.city}
                </p>
              </div>
            </div>
          )}

          {/* Order Items */}
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-3">Order Items</h4>
            <div className="space-y-2">
              {order.order_items?.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    {/* Handle multiple variants */}
                    {item.options?.variants && item.options.variants.length > 0 ? (
                      <div className="text-xs text-green-600 space-y-0.5">
                        {item.options.variants.map((v, idx) => (
                          <p key={idx}>{v.variant_type?.replace(/_/g, " ")}: {v.variant_name}</p>
                        ))}
                      </div>
                    ) : item.options?.variant_name && (
                      <p className="text-xs text-green-600">
                        {item.options.variant_type?.replace(/_/g, " ")}: {item.options.variant_name}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium">GHS {item.total_price.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total</span>
              <span className="text-green-600">GHS {(order.total_amount || 0).toFixed(2)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {["pending", "confirmed"].includes(order.status) && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="flex-1" disabled={cancellingId === order.id}>
                    {cancellingId === order.id ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Cancelling...
                      </>
                    ) : (
                      "Cancel Order"
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will cancel order #{order.order_number}. This action cannot be undone.
                      {order.payment_status === "paid" &&
                        " Any payment made will be refunded according to our refund policy."}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep Order</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleCancelOrder(order.id)}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      Yes, Cancel Order
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            <Link href="/shop" className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Reorder
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/shop" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Shop
            </Link>
            <h1 className="text-3xl font-bold">My Orders</h1>
          </div>
          <Button variant="outline" onClick={fetchOrders} className="bg-transparent">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {orders.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6">Start shopping to see your orders here</p>
              <Link href="/shop">
                <Button className="bg-green-600 hover:bg-green-700">Browse Products</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="active">
                    Active ({activeOrders.length})
                  </TabsTrigger>
                  <TabsTrigger value="history">
                    History ({completedOrders.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="active" className="space-y-3">
                  {activeOrders.length === 0 ? (
                    <Card className="text-center py-8">
                      <CardContent>
                        <p className="text-muted-foreground">No active orders</p>
                      </CardContent>
                    </Card>
                  ) : (
                    activeOrders.map(renderOrderCard)
                  )}
                </TabsContent>

                <TabsContent value="history" className="space-y-3">
                  {completedOrders.length === 0 ? (
                    <Card className="text-center py-8">
                      <CardContent>
                        <p className="text-muted-foreground">No order history</p>
                      </CardContent>
                    </Card>
                  ) : (
                    completedOrders.map(renderOrderCard)
                  )}
                </TabsContent>
              </Tabs>
            </div>

            <div className="lg:col-span-3">
              {selectedOrder ? (
                renderOrderDetails(selectedOrder)
              ) : (
                <Card className="flex items-center justify-center h-full min-h-[400px]">
                  <CardContent className="text-center">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-muted-foreground">Select an order to view details</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

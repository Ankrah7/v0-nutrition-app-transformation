"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/hooks/use-toast"
import type { Order, OrderItem, OrderStatus, PaymentStatus, Store } from "@/types/ecommerce"
import { Clock, CheckCircle, ChefHat, Package, Truck, XCircle, RefreshCw, Search, ShoppingCart, Loader2, Eye, User, Phone, MapPin, CreditCard, MessageSquare, Printer } from "lucide-react"

interface OrderManagementProps {
  storeId?: string
}

const ORDER_STATUSES: { value: OrderStatus; label: string; color: string; icon: any }[] = [
  { value: "pending", label: "Pending", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  { value: "confirmed", label: "Confirmed", color: "bg-green-100 text-green-800", icon: CheckCircle },
  { value: "preparing", label: "Preparing", color: "bg-emerald-100 text-emerald-800", icon: ChefHat },
  { value: "ready", label: "Ready", color: "bg-green-100 text-green-800", icon: Package },
  { value: "out_for_delivery", label: "Out for Delivery", color: "bg-emerald-100 text-emerald-800", icon: Truck },
  { value: "delivered", label: "Delivered", color: "bg-emerald-100 text-emerald-800", icon: CheckCircle },
  { value: "cancelled", label: "Cancelled", color: "bg-red-100 text-red-800", icon: XCircle },
  { value: "refunded", label: "Refunded", color: "bg-gray-100 text-gray-800", icon: RefreshCw },
]

const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-green-100 text-green-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
}

export default function OrderManagement({ storeId }: OrderManagementProps) {
  const supabase = createClient()
  const [orders, setOrders] = useState<Order[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [selectedStore, setSelectedStore] = useState<string>(storeId || "all")
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("today")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    fetchStores()
    fetchOrders()
    
    // Set up real-time subscription for new orders
    const channel = supabase
      .channel("orders-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          fetchOrders()
          if (payload.eventType === "INSERT") {
            toast({
              title: "New Order!",
              description: `Order #${(payload.new as Order).order_number} received`,
            })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [selectedStore, statusFilter, dateFilter])

  const fetchStores = async () => {
    const { data } = await supabase.from("stores").select("*").eq("is_active", true)
    if (data) setStores(data)
  }

  const fetchOrders = async () => {
    setIsLoading(true)
    try {
      let query = supabase
        .from("orders")
        .select(`
          *,
          items:order_items(*, item:inventory_items(*)),
          customer:customers(*),
          store:stores(*),
          delivery:delivery_tracking(*),
          payments:payment_transactions(*)
        `)
        .order("created_at", { ascending: false })

      if (selectedStore !== "all") {
        query = query.eq("store_id", selectedStore)
      }

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter)
      }

      // Date filter
      const now = new Date()
      if (dateFilter === "today") {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
        query = query.gte("created_at", startOfDay)
      } else if (dateFilter === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
        query = query.gte("created_at", weekAgo)
      } else if (dateFilter === "month") {
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()).toISOString()
        query = query.gte("created_at", monthAgo)
      }

      const { data, error } = await query.limit(100)
      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error("Error fetching orders:", error)
      toast({ title: "Error", description: "Failed to load orders", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus, notes?: string) => {
    setIsUpdating(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      // Update order status
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", orderId)

      if (error) throw error

      // Add to status history
      await supabase.from("order_status_history").insert({
        order_id: orderId,
        old_status: selectedOrder?.status,
        new_status: newStatus,
        changed_by: user?.id,
        notes
      })

      // Create notification - use customer_phone from order first, then fall back to customer record
      const customerPhone = selectedOrder?.customer_phone || selectedOrder?.customer?.phone
      const customerEmail = selectedOrder?.customer_email || selectedOrder?.customer?.email
      const notificationMessage = getStatusMessage(newStatus, selectedOrder.order_number)
      
      await supabase.from("order_notifications").insert({
        order_id: orderId,
        notification_type: newStatus === "confirmed" ? "order_confirmed" : 
                          newStatus === "preparing" ? "preparing" :
                          newStatus === "ready" ? "ready" :
                          newStatus === "out_for_delivery" ? "out_for_delivery" :
                          newStatus === "delivered" ? "delivered" : "order_placed",
        channel: "sms",
        recipient: customerPhone || customerEmail,
        message: notificationMessage,
        status: "pending"
      })
      
      // Send SMS notification via Hubtel
      if (customerPhone) {
        try {
          const smsResponse = await fetch("/api/sms/hubtel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: customerPhone,
              message: notificationMessage,
              from: "VitaVege"
            })
          })
            
            const smsResult = await smsResponse.json()
            
            // Update notification status based on SMS result
            if (smsResult.success) {
              await supabase
                .from("order_notifications")
                .update({ status: "sent", sent_at: new Date().toISOString() })
                .eq("order_id", orderId)
                .eq("notification_type", newStatus === "confirmed" ? "order_confirmed" : 
                                        newStatus === "preparing" ? "preparing" :
                                        newStatus === "ready" ? "ready" :
                                        newStatus === "out_for_delivery" ? "out_for_delivery" :
                                        newStatus === "delivered" ? "delivered" : "order_placed")
                .order("created_at", { ascending: false })
                .limit(1)
            }
          } catch (smsError) {
            console.error("[SMS] Failed to send status notification:", smsError)
          }
        }

      toast({ title: "Success", description: `Order status updated to ${newStatus}` })
      fetchOrders()
      
      if (selectedOrder) {
        setSelectedOrder({ ...selectedOrder, status: newStatus })
      }
    } catch (error) {
      console.error("Error updating order:", error)
      toast({ title: "Error", description: "Failed to update order", variant: "destructive" })
    } finally {
      setIsUpdating(false)
    }
  }

  const updatePaymentStatus = async (orderId: string, newStatus: PaymentStatus, notes?: string) => {
    setIsUpdating(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      const { error } = await supabase
        .from("orders")
        .update({ 
          payment_status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq("id", orderId)

      if (error) throw error

      // Record payment transaction if completed
      if (newStatus === "completed" && selectedOrder) {
        await supabase.from("payment_transactions").insert({
          order_id: orderId,
          amount: selectedOrder.total_amount,
          currency: "GHS",
          payment_method: selectedOrder.payment_method,
          status: "success",
          processed_at: new Date().toISOString(),
          notes: notes || "Manual payment confirmation"
        })
      }

      toast({ title: "Success", description: `Payment status updated to ${newStatus}` })
      fetchOrders()
      
      if (selectedOrder) {
        setSelectedOrder({ ...selectedOrder, payment_status: newStatus })
      }
    } catch (error) {
      console.error("Error updating payment:", error)
      toast({ title: "Error", description: "Failed to update payment status", variant: "destructive" })
    } finally {
      setIsUpdating(false)
    }
  }

  const getStatusMessage = (status: OrderStatus, orderNumber: string): string => {
    const messages: Record<OrderStatus, string> = {
      pending: `Your order #${orderNumber} has been received`,
      confirmed: `Your order #${orderNumber} has been confirmed. We'll alert you when it's ready for pickup at Laing Room 38`,
      preparing: `Your order #${orderNumber} is being prepared`,
      ready: `Your order #${orderNumber} is ready for pickup at Laing Room 38`,
      out_for_delivery: `Your order #${orderNumber} is on its way`,
      delivered: `Your order #${orderNumber} has been delivered`,
      cancelled: `Your order #${orderNumber} has been cancelled`,
      refunded: `Your order #${orderNumber} has been refunded`
    }
    return messages[status]
  }

  const getStatusBadge = (status: OrderStatus) => {
    const statusInfo = ORDER_STATUSES.find(s => s.value === status)
    if (!statusInfo) return <Badge>{status}</Badge>
    const Icon = statusInfo.icon
    return (
      <Badge className={`${statusInfo.color} gap-1`}>
        <Icon className="h-3 w-3" />
        {statusInfo.label}
      </Badge>
    )
  }

  const getPaymentBadge = (status: PaymentStatus) => {
    return <Badge className={PAYMENT_STATUS_COLORS[status]}>{status}</Badge>
  }

  const filteredOrders = orders.filter(order => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return order.order_number.toLowerCase().includes(query) ||
             order.customer?.first_name?.toLowerCase().includes(query) ||
             order.customer?.last_name?.toLowerCase().includes(query) ||
             order.customer?.phone?.includes(query)
    }
    return true
  })

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === "pending").length,
    confirmed: orders.filter(o => o.status === "confirmed").length,
    preparing: orders.filter(o => o.status === "preparing").length,
    ready: orders.filter(o => o.status === "ready").length,
    delivered: orders.filter(o => o.status === "delivered").length,
    totalRevenue: orders.filter(o => o.payment_status === "completed").reduce((sum, o) => sum + o.total_amount, 0)
  }

  const getOrdersByStatus = (status: string) => {
    if (status === "all") return filteredOrders
    if (status === "active") return filteredOrders.filter(o => ["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(o.status))
    return filteredOrders.filter(o => o.status === status)
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700">{stats.total}</p>
              <p className="text-xs text-green-600">Total Orders</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
              <p className="text-xs text-yellow-600">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-700">{stats.preparing}</p>
              <p className="text-xs text-emerald-600">Preparing</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-700">{stats.ready}</p>
              <p className="text-xs text-green-600">Ready</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-700">{stats.delivered}</p>
              <p className="text-xs text-emerald-600">Delivered</p>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-2 bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-700">GHS {stats.totalRevenue.toFixed(2)}</p>
              <p className="text-xs text-emerald-600">Revenue</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by order #, customer name, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={selectedStore} onValueChange={setSelectedStore}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Select store" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stores</SelectItem>
                {stores.map(store => (
                  <SelectItem key={store.id} value={store.id}>{store.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => fetchOrders()} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 md:grid-cols-6">
          <TabsTrigger value="all">All ({filteredOrders.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({getOrdersByStatus("active").length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
          <TabsTrigger value="preparing">Preparing ({stats.preparing})</TabsTrigger>
          <TabsTrigger value="ready" className="hidden md:flex">Ready ({stats.ready})</TabsTrigger>
          <TabsTrigger value="delivered" className="hidden md:flex">Delivered ({stats.delivered})</TabsTrigger>
        </TabsList>

        {["all", "active", "pending", "confirmed", "preparing", "ready", "delivered"].map(tab => (
          <TabsContent key={tab} value={tab}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Orders
                </CardTitle>
                <CardDescription>{getOrdersByStatus(tab).length} orders</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : getOrdersByStatus(tab).length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-medium text-lg">No orders found</h3>
                    <p className="text-muted-foreground">Orders will appear here when customers place them</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order #</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Hostel/Room</TableHead>
                          <TableHead>Items</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Time</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {getOrdersByStatus(tab).map((order) => {
                          const hostel = (order.metadata as any)?.hostel
                          const roomNumber = (order.metadata as any)?.roomNumber
                          return (
                          <TableRow key={order.id} className="cursor-pointer hover:bg-muted/50" onClick={() => { setSelectedOrder(order); setIsDetailOpen(true); }}>
                            <TableCell className="font-medium">{order.order_number}</TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium">{order.customer?.first_name} {order.customer?.last_name}</p>
                                <p className="text-xs text-muted-foreground">{order.customer?.phone}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {hostel && <p className="font-medium">{hostel}</p>}
                                {roomNumber && <p className="text-xs text-muted-foreground">{roomNumber}</p>}
                                {!hostel && !roomNumber && <p className="text-muted-foreground">—</p>}
                              </div>
                            </TableCell>
                            <TableCell>{order.items?.length || 0} items</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">{order.order_type}</Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium">GHS {order.total_amount.toFixed(2)}</TableCell>
                            <TableCell>{getPaymentBadge(order.payment_status)}</TableCell>
                            <TableCell>{getStatusBadge(order.status)}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); setIsDetailOpen(true); }}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Order Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>Order #{selectedOrder.order_number}</span>
                  {getStatusBadge(selectedOrder.status)}
                </DialogTitle>
                <DialogDescription>
                  Placed on {new Date(selectedOrder.created_at).toLocaleDateString()} at {new Date(selectedOrder.created_at).toLocaleTimeString()}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-6 py-4">
                {/* Customer Info */}
                <div className="grid md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Customer
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="font-medium">{selectedOrder.customer_name || `${selectedOrder.customer?.first_name || ""} ${selectedOrder.customer?.last_name || ""}`.trim() || "Guest"}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {selectedOrder.customer_phone || selectedOrder.customer?.phone || "N/A"}
                        </p>
                        <p className="text-sm text-muted-foreground">{selectedOrder.customer_email || selectedOrder.customer?.email}</p>
                      </div>
                      {((selectedOrder.metadata as any)?.hostel || (selectedOrder.metadata as any)?.roomNumber) && (
                        <div className="border-t pt-3">
                          <p className="text-xs font-semibold text-muted-foreground mb-1">Accommodation</p>
                          {(selectedOrder.metadata as any)?.hostel && (
                            <p className="text-sm font-medium">{(selectedOrder.metadata as any).hostel}</p>
                          )}
                          {(selectedOrder.metadata as any)?.roomNumber && (
                            <p className="text-sm text-muted-foreground">Room: {(selectedOrder.metadata as any).roomNumber}</p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {selectedOrder.order_type === "delivery" && selectedOrder.delivery_address && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Delivery Address
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">{selectedOrder.delivery_address.street}</p>
                        <p className="text-sm">{selectedOrder.delivery_address.city}, {selectedOrder.delivery_address.region}</p>
                        {selectedOrder.delivery_instructions && (
                          <p className="text-sm text-muted-foreground mt-2">
                            <strong>Instructions:</strong> {selectedOrder.delivery_instructions}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Order Items */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Order Items</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedOrder.items?.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                          <div className="flex-1">
                            <p className="font-medium">{item.item_name || item.name}</p>
                            {/* Handle multiple variants */}
                            {item.options?.variants && item.options.variants.length > 0 ? (
                              <div className="text-xs text-green-600 font-medium space-y-0.5">
                                {item.options.base_price && (
                                  <p className="text-muted-foreground">Base: GHS {item.options.base_price.toFixed(2)}</p>
                                )}
                                {item.options.variants.map((v: any, idx: number) => (
                                  <p key={idx}>+ {v.variant_type?.replace(/_/g, " ")}: {v.variant_name} (GHS {v.variant_price?.toFixed(2)})</p>
                                ))}
                              </div>
                            ) : item.options?.variant_name && (
                              <p className="text-xs text-green-600 font-medium">
                                {item.options.variant_type?.replace(/_/g, " ")}: {item.options.variant_name}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">
                              {item.quantity} x GHS {(item.unit_price || 0).toFixed(2)}
                            </p>
                            {item.special_instructions && (
                              <p className="text-xs text-amber-600 mt-1">{item.special_instructions}</p>
                            )}
                          </div>
                          <p className="font-medium">GHS {(item.total_price || 0).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>

                    <Separator className="my-4" />

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <span>GHS {selectedOrder.subtotal.toFixed(2)}</span>
                      </div>
                      {selectedOrder.delivery_fee > 0 && (
                        <div className="flex justify-between text-sm">
                          <span>Delivery Fee</span>
                          <span>GHS {selectedOrder.delivery_fee.toFixed(2)}</span>
                        </div>
                      )}
                      {selectedOrder.tax_amount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span>Tax</span>
                          <span>GHS {selectedOrder.tax_amount.toFixed(2)}</span>
                        </div>
                      )}
                      {selectedOrder.discount_amount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                          <span>Discount</span>
                          <span>-GHS {selectedOrder.discount_amount.toFixed(2)}</span>
                        </div>
                      )}
                      <Separator />
                      <div className="flex justify-between font-bold">
                        <span>Total</span>
                        <span>GHS {selectedOrder.total_amount.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Info */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Payment
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium capitalize">{selectedOrder.payment_method || "Not specified"}</p>
                        {selectedOrder.payments?.[0] && (
                          <p className="text-sm text-muted-foreground">
                            Ref: {selectedOrder.payments[0].provider_transaction_id || "N/A"}
                          </p>
                        )}
                      </div>
                      {getPaymentBadge(selectedOrder.payment_status)}
                    </div>
                    
                    {/* Payment Status Update */}
                    <div className="pt-2 border-t">
                      <Label className="text-xs text-muted-foreground mb-2 block">Update Payment Status</Label>
                      <div className="flex flex-wrap gap-2">
                        {(["pending", "processing", "completed", "failed", "refunded"] as PaymentStatus[])
                          .filter(s => s !== selectedOrder.payment_status)
                          .map(status => (
                            <Button
                              key={status}
                              variant="outline"
                              size="sm"
                              onClick={() => updatePaymentStatus(selectedOrder.id, status)}
                              disabled={isUpdating}
                              className={`text-xs ${PAYMENT_STATUS_COLORS[status]}`}
                            >
                              {isUpdating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Button>
                          ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Status Update */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Update Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {ORDER_STATUSES.filter(s => s.value !== selectedOrder.status).map(status => {
                        const Icon = status.icon
                        return (
                          <Button
                            key={status.value}
                            variant="outline"
                            size="sm"
                            onClick={() => updateOrderStatus(selectedOrder.id, status.value)}
                            disabled={isUpdating}
                            className={`gap-1 ${status.color}`}
                          >
                            {isUpdating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Icon className="h-3 w-3" />}
                            {status.label}
                          </Button>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Notes */}
                {selectedOrder.notes && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Order Notes
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedOrder.notes}</p>
                    </CardContent>
                  </Card>
                )}
              </div>

              <DialogFooter className="flex-col sm:flex-row gap-2">
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Printer className="h-4 w-4" />
                  Print Order
                </Button>
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Phone className="h-4 w-4" />
                  Call Customer
                </Button>
                <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

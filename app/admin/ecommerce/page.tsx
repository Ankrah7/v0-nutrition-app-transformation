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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { 
  Store, 
  Package, 
  ShoppingCart, 
  Users, 
  CreditCard,
  Truck,
  Settings,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Eye,
  Loader2,
  RefreshCw,
  Shield,
  UserPlus,
  ArrowLeft,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  Tag
} from "lucide-react"
import InventoryManagement from "@/components/ecommerce/inventory-management"
import OrderManagement from "@/components/ecommerce/order-management"
import type { Store as StoreType, EcommerceRoleAssignment, EcommerceRole, PromoCode } from "@/types/ecommerce"
import Link from "next/link"

const STORE_TYPES = [
  { value: "restaurant", label: "Restaurant / Kitchen" },
  { value: "grocery", label: "Grocery Store" },
  { value: "hybrid", label: "Hybrid (Both)" }
]

const ECOMMERCE_ROLES: { value: EcommerceRole; label: string; description: string }[] = [
  { value: "super_admin", label: "Super Admin", description: "Full access to all features" },
  { value: "store_manager", label: "Store Manager", description: "Manage store settings, products, and orders" },
  { value: "inventory_manager", label: "Inventory Manager", description: "Manage products and stock levels" },
  { value: "order_manager", label: "Order Manager", description: "Process and manage orders" },
  { value: "delivery_manager", label: "Delivery Manager", description: "Manage deliveries and drivers" },
  { value: "customer_support", label: "Customer Support", description: "Handle customer inquiries and issues" }
]

const PAYMENT_METHODS = [
  { value: "card", label: "Card Payment" },
  { value: "mobile_money", label: "Mobile Money" },
  { value: "cash_on_delivery", label: "Cash on Delivery" },
  { value: "bank_transfer", label: "Bank Transfer" }
]

export default function EcommerceAdminPage() {
  const router = useRouter()
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState("dashboard")
  const [isLoading, setIsLoading] = useState(true)
  const [stores, setStores] = useState<StoreType[]>([])
  const [roles, setRoles] = useState<(EcommerceRoleAssignment & { user_email?: string })[]>([])
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([])
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    todayRevenue: 0,
    weekRevenue: 0,
    monthRevenue: 0,
    totalCustomers: 0,
    lowStockItems: 0,
    activePromoCodes: 0
  })
  
  // Dialogs
  const [isStoreDialogOpen, setIsStoreDialogOpen] = useState(false)
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [isPromoDialogOpen, setIsPromoDialogOpen] = useState(false)
  const [selectedStore, setSelectedStore] = useState<StoreType | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Form states
  const [storeForm, setStoreForm] = useState({
    name: "",
    slug: "",
    description: "",
    store_type: "grocery" as "restaurant" | "grocery" | "hybrid",
    address: "",
    city: "",
    region: "",
    phone: "",
    email: "",
    whatsapp: "",
    delivery_enabled: true,
    pickup_enabled: true,
    minimum_order: 0,
    delivery_fee: 5,
    free_delivery_threshold: 100,
    payment_methods: ["mobile_money", "cash_on_delivery"] as string[],
    is_active: true
  })

  const [roleForm, setRoleForm] = useState({
    user_email: "",
    store_id: "",
    role: "order_manager" as EcommerceRole
  })

  const [promoForm, setPromoForm] = useState({
    code: "",
    description: "",
    discount_type: "percentage" as "percentage" | "fixed",
    discount_value: 10,
    minimum_order: 0,
    maximum_discount: 50,
    usage_limit: 100,
    valid_from: new Date().toISOString().split("T")[0],
    valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    store_id: "",
    is_active: true
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      await Promise.all([
        fetchStores(),
        fetchRoles(),
        fetchPromoCodes(),
        fetchStats()
      ])
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchStores = async () => {
    const { data } = await supabase.from("stores").select("*").order("created_at", { ascending: false })
    if (data) setStores(data)
  }

  const fetchRoles = async () => {
    const { data } = await supabase
      .from("ecommerce_roles")
      .select("*, user:user_id(email)")
      .order("created_at", { ascending: false })
    if (data) setRoles(data.map(r => ({ ...r, user_email: (r.user as any)?.email })))
  }

  const fetchPromoCodes = async () => {
    const { data } = await supabase.from("promo_codes").select("*").order("created_at", { ascending: false })
    if (data) setPromoCodes(data)
  }

  const fetchStats = async () => {
    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    const [ordersResult, customersResult, lowStockResult, promoResult] = await Promise.all([
      supabase.from("orders").select("id, status, total_amount, payment_status, created_at"),
      supabase.from("customers").select("id", { count: "exact" }),
      supabase.from("inventory_items").select("id", { count: "exact" }).lte("quantity_in_stock", supabase.rpc("get_reorder_level")),
      supabase.from("promo_codes").select("id", { count: "exact" }).eq("is_active", true)
    ])

    const orders = ordersResult.data || []
    const completedOrders = orders.filter(o => o.payment_status === "completed")
    
    setStats({
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === "pending").length,
      todayRevenue: completedOrders.filter(o => o.created_at >= startOfDay).reduce((sum, o) => sum + o.total_amount, 0),
      weekRevenue: completedOrders.filter(o => o.created_at >= startOfWeek).reduce((sum, o) => sum + o.total_amount, 0),
      monthRevenue: completedOrders.filter(o => o.created_at >= startOfMonth).reduce((sum, o) => sum + o.total_amount, 0),
      totalCustomers: customersResult.count || 0,
      lowStockItems: lowStockResult.count || 0,
      activePromoCodes: promoResult.count || 0
    })
  }

  const handleCreateStore = async () => {
    if (!storeForm.name || !storeForm.slug) {
      toast({ title: "Error", description: "Please fill in required fields", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const { error } = await supabase.from("stores").insert({
        name: storeForm.name,
        slug: storeForm.slug,
        description: storeForm.description,
        type: storeForm.store_type,
        address: storeForm.address,
        city: storeForm.city,
        region: storeForm.region,
        phone: storeForm.phone,
        email: storeForm.email,
        whatsapp: storeForm.whatsapp,
        delivery_enabled: storeForm.delivery_enabled,
        pickup_enabled: storeForm.pickup_enabled,
        min_order_amount: storeForm.minimum_order,
        delivery_fee: storeForm.delivery_fee,
        payment_methods: storeForm.payment_methods,
        is_active: storeForm.is_active,
        country: "Ghana"
      })

      if (error) throw error
      
      toast({ title: "Success", description: "Store created successfully" })
      setIsStoreDialogOpen(false)
      resetStoreForm()
      fetchStores()
    } catch (error: any) {
      console.error("Error creating store:", error)
      toast({ title: "Error", description: error.message || "Failed to create store", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateStore = async () => {
    if (!selectedStore) return

    setIsSaving(true)
    try {
      const { error } = await supabase
        .from("stores")
        .update({
          name: storeForm.name,
          slug: storeForm.slug,
          description: storeForm.description,
          type: storeForm.store_type,
          address: storeForm.address,
          city: storeForm.city,
          region: storeForm.region,
          phone: storeForm.phone,
          email: storeForm.email,
          whatsapp: storeForm.whatsapp,
          delivery_enabled: storeForm.delivery_enabled,
          pickup_enabled: storeForm.pickup_enabled,
          min_order_amount: storeForm.minimum_order,
          delivery_fee: storeForm.delivery_fee,
          payment_methods: storeForm.payment_methods,
          is_active: storeForm.is_active,
          updated_at: new Date().toISOString()
        })
        .eq("id", selectedStore.id)

      if (error) throw error
      
      toast({ title: "Success", description: "Store updated successfully" })
      setIsStoreDialogOpen(false)
      setSelectedStore(null)
      resetStoreForm()
      fetchStores()
    } catch (error: any) {
      console.error("Error updating store:", error)
      toast({ title: "Error", description: error.message || "Failed to update store", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleAssignRole = async () => {
    if (!roleForm.user_email || !roleForm.role) {
      toast({ title: "Error", description: "Please fill in required fields", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const res = await fetch("/api/admin/ecommerce/assign-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: roleForm.user_email,
          store_id: roleForm.store_id || null,
          role: roleForm.role,
        }),
      })
      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || "Failed to assign role")
      }

      toast({ title: "Success", description: "Role assigned successfully" })
      setIsRoleDialogOpen(false)
      setRoleForm({ user_email: "", store_id: "", role: "order_manager" })
      fetchRoles()
    } catch (error: any) {
      console.error("Error assigning role:", error)
      toast({ title: "Error", description: error.message || "Failed to assign role", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCreatePromoCode = async () => {
    if (!promoForm.code) {
      toast({ title: "Error", description: "Please enter a promo code", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const { error } = await supabase.from("promo_codes").insert({
        ...promoForm,
        store_id: promoForm.store_id || null,
        code: promoForm.code.toUpperCase()
      })

      if (error) throw error
      
      toast({ title: "Success", description: "Promo code created successfully" })
      setIsPromoDialogOpen(false)
      fetchPromoCodes()
    } catch (error: any) {
      console.error("Error creating promo code:", error)
      toast({ title: "Error", description: error.message || "Failed to create promo code", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteRole = async (roleId: string) => {
    if (!confirm("Are you sure you want to remove this role assignment?")) return

    try {
      const { error } = await supabase.from("ecommerce_roles").delete().eq("id", roleId)
      if (error) throw error
      toast({ title: "Success", description: "Role removed" })
      fetchRoles()
    } catch (error) {
      toast({ title: "Error", description: "Failed to remove role", variant: "destructive" })
    }
  }

  const handleDeletePromoCode = async (promoId: string) => {
    if (!confirm("Are you sure you want to delete this promo code?")) return

    try {
      const { error } = await supabase.from("promo_codes").delete().eq("id", promoId)
      if (error) throw error
      toast({ title: "Success", description: "Promo code deleted" })
      fetchPromoCodes()
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete promo code", variant: "destructive" })
    }
  }

  const resetStoreForm = () => {
    setStoreForm({
      name: "",
      slug: "",
      description: "",
      store_type: "grocery",
      address: "",
      city: "",
      region: "",
      phone: "",
      email: "",
      whatsapp: "",
      delivery_enabled: true,
      pickup_enabled: true,
      minimum_order: 0,
      delivery_fee: 5,
      free_delivery_threshold: 100,
      payment_methods: ["mobile_money", "cash_on_delivery"],
      is_active: true
    })
  }

  const openEditStore = (store: any) => {
    setSelectedStore(store)
    setStoreForm({
      name: store.name,
      slug: store.slug,
      description: store.description || "",
      store_type: store.type || "grocery",
      address: store.address || "",
      city: store.city || "",
      region: store.region || "",
      phone: store.phone || "",
      email: store.email || "",
      whatsapp: store.whatsapp || "",
      delivery_enabled: store.delivery_enabled ?? true,
      pickup_enabled: store.pickup_enabled ?? true,
      minimum_order: store.min_order_amount || 0,
      delivery_fee: store.delivery_fee || 0,
      free_delivery_threshold: 0,
      payment_methods: store.payment_methods || [],
      is_active: store.is_active ?? true
    })
    setIsStoreDialogOpen(true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">E-commerce Management</h1>
            <p className="text-muted-foreground">Manage orders, inventory, stores, and users</p>
          </div>
        </div>
        <Button onClick={() => fetchData()} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 mb-6">
          <TabsTrigger value="dashboard" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2">
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Orders</span>
          </TabsTrigger>
          <TabsTrigger value="inventory" className="gap-2">
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">Inventory</span>
          </TabsTrigger>
          <TabsTrigger value="stores" className="gap-2">
            <Store className="h-4 w-4" />
            <span className="hidden sm:inline">Stores</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Users</span>
          </TabsTrigger>
          <TabsTrigger value="promos" className="gap-2">
            <Tag className="h-4 w-4" />
            <span className="hidden sm:inline">Promos</span>
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard">
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600">Total Orders</p>
                      <p className="text-3xl font-bold text-green-700">{stats.totalOrders}</p>
                    </div>
                    <ShoppingCart className="h-10 w-10 text-green-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-600">Pending Orders</p>
                      <p className="text-3xl font-bold text-yellow-700">{stats.pendingOrders}</p>
                    </div>
                    <Clock className="h-10 w-10 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600">Today's Revenue</p>
                      <p className="text-3xl font-bold text-green-700">GHS {stats.todayRevenue.toFixed(0)}</p>
                    </div>
                    <DollarSign className="h-10 w-10 text-green-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-emerald-600">This Month</p>
                      <p className="text-3xl font-bold text-emerald-700">GHS {stats.monthRevenue.toFixed(0)}</p>
                    </div>
                    <TrendingUp className="h-10 w-10 text-emerald-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-teal-600">Total Customers</p>
                      <p className="text-3xl font-bold text-teal-700">{stats.totalCustomers}</p>
                    </div>
                    <Users className="h-10 w-10 text-teal-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-600">Low Stock Alerts</p>
                      <p className="text-3xl font-bold text-amber-700">{stats.lowStockItems}</p>
                    </div>
                    <AlertTriangle className="h-10 w-10 text-amber-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent" onClick={() => setActiveTab("orders")}>
                    <ShoppingCart className="h-6 w-6" />
                    View Orders
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent" onClick={() => setActiveTab("inventory")}>
                    <Package className="h-6 w-6" />
                    Manage Inventory
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent" onClick={() => { resetStoreForm(); setSelectedStore(null); setIsStoreDialogOpen(true); }}>
                    <Plus className="h-6 w-6" />
                    Add Store
                  </Button>
                  <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent" onClick={() => setIsPromoDialogOpen(true)}>
                    <Tag className="h-6 w-6" />
                    Create Promo
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders">
          <OrderManagement />
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory">
          <InventoryManagement />
        </TabsContent>

        {/* Stores Tab */}
        <TabsContent value="stores">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Stores</CardTitle>
                <CardDescription>Manage your restaurant and grocery stores</CardDescription>
              </div>
              <Dialog open={isStoreDialogOpen} onOpenChange={setIsStoreDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2" onClick={() => { resetStoreForm(); setSelectedStore(null); }}>
                    <Plus className="h-4 w-4" />
                    Add Store
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{selectedStore ? "Edit Store" : "Create New Store"}</DialogTitle>
                    <DialogDescription>
                      {selectedStore ? "Update store details" : "Add a new store to your platform"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Store Name *</Label>
                        <Input
                          value={storeForm.name}
                          onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>URL Slug *</Label>
                        <Input
                          value={storeForm.slug}
                          onChange={(e) => setStoreForm({ ...storeForm, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                          placeholder="my-store"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Store Type *</Label>
                      <Select value={storeForm.store_type} onValueChange={(v: any) => setStoreForm({ ...storeForm, store_type: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STORE_TYPES.map(type => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={storeForm.description}
                        onChange={(e) => setStoreForm({ ...storeForm, description: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Address</Label>
                        <Input
                          value={storeForm.address}
                          onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>City</Label>
                        <Input
                          value={storeForm.city}
                          onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input
                          value={storeForm.phone}
                          onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={storeForm.email}
                          onChange={(e) => setStoreForm({ ...storeForm, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>WhatsApp</Label>
                        <Input
                          value={storeForm.whatsapp}
                          onChange={(e) => setStoreForm({ ...storeForm, whatsapp: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Minimum Order (GHS)</Label>
                        <Input
                          type="number"
                          value={storeForm.minimum_order}
                          onChange={(e) => setStoreForm({ ...storeForm, minimum_order: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Delivery Fee (GHS)</Label>
                        <Input
                          type="number"
                          value={storeForm.delivery_fee}
                          onChange={(e) => setStoreForm({ ...storeForm, delivery_fee: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Free Delivery Above (GHS)</Label>
                        <Input
                          type="number"
                          value={storeForm.free_delivery_threshold}
                          onChange={(e) => setStoreForm({ ...storeForm, free_delivery_threshold: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={storeForm.delivery_enabled}
                          onCheckedChange={(v) => setStoreForm({ ...storeForm, delivery_enabled: v })}
                        />
                        <Label>Delivery</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={storeForm.pickup_enabled}
                          onCheckedChange={(v) => setStoreForm({ ...storeForm, pickup_enabled: v })}
                        />
                        <Label>Pickup</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={storeForm.is_active}
                          onCheckedChange={(v) => setStoreForm({ ...storeForm, is_active: v })}
                        />
                        <Label>Active</Label>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsStoreDialogOpen(false)}>Cancel</Button>
                    <Button onClick={selectedStore ? handleUpdateStore : handleCreateStore} disabled={isSaving}>
                      {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      {selectedStore ? "Save Changes" : "Create Store"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {stores.length === 0 ? (
                <div className="text-center py-12">
                  <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-lg">No stores yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first store to start selling</p>
                  <Button onClick={() => { resetStoreForm(); setSelectedStore(null); setIsStoreDialogOpen(true); }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Store
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Store</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Delivery</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stores.map((store) => (
                      <TableRow key={store.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{store.name}</p>
                            <p className="text-xs text-muted-foreground">/{store.slug}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{store.type || "grocery"}</Badge>
                        </TableCell>
                        <TableCell>{store.city || "Not set"}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {store.delivery_enabled && <Badge variant="secondary" className="text-xs">Delivery</Badge>}
                            {store.pickup_enabled && <Badge variant="secondary" className="text-xs">Pickup</Badge>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={store.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {store.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => openEditStore(store)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>E-commerce Users & Roles</CardTitle>
                <CardDescription>Manage staff access to the e-commerce system</CardDescription>
              </div>
              <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <UserPlus className="h-4 w-4" />
                    Assign Role
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Assign E-commerce Role</DialogTitle>
                    <DialogDescription>Grant a user access to e-commerce management features</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label>User Email *</Label>
                      <Input
                        type="email"
                        value={roleForm.user_email}
                        onChange={(e) => setRoleForm({ ...roleForm, user_email: e.target.value })}
                        placeholder="user@example.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Role *</Label>
                      <Select value={roleForm.role} onValueChange={(v: EcommerceRole) => setRoleForm({ ...roleForm, role: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ECOMMERCE_ROLES.map(role => (
                            <SelectItem key={role.value} value={role.value}>
                              <div>
                                <p className="font-medium">{role.label}</p>
                                <p className="text-xs text-muted-foreground">{role.description}</p>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Store (Optional)</Label>
                      <Select value={roleForm.store_id} onValueChange={(v) => setRoleForm({ ...roleForm, store_id: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="All stores" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Stores</SelectItem>
                          {stores.map(store => (
                            <SelectItem key={store.id} value={store.id}>{store.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">Leave empty to grant access to all stores</p>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleAssignRole} disabled={isSaving}>
                      {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Assign Role
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {roles.length === 0 ? (
                <div className="text-center py-12">
                  <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-lg">No roles assigned</h3>
                  <p className="text-muted-foreground mb-4">Assign roles to users to give them access</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Store</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roles.map((role) => (
                      <TableRow key={role.id}>
                        <TableCell className="font-medium">{role.user_email || role.user_id}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {ECOMMERCE_ROLES.find(r => r.value === role.role)?.label || role.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {stores.find(s => s.id === role.store_id)?.name || "All Stores"}
                        </TableCell>
                        <TableCell>
                          <Badge className={role.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {role.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(role.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteRole(role.id)} className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Promos Tab */}
        <TabsContent value="promos">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Promo Codes</CardTitle>
                <CardDescription>Manage discount codes and promotions</CardDescription>
              </div>
              <Dialog open={isPromoDialogOpen} onOpenChange={setIsPromoDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Promo
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Promo Code</DialogTitle>
                    <DialogDescription>Create a new discount code for customers</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Promo Code *</Label>
                        <Input
                          value={promoForm.code}
                          onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })}
                          placeholder="SAVE20"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Discount Type</Label>
                        <Select value={promoForm.discount_type} onValueChange={(v: any) => setPromoForm({ ...promoForm, discount_type: v })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="percentage">Percentage (%)</SelectItem>
                            <SelectItem value="fixed">Fixed Amount (GHS)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Discount Value</Label>
                        <Input
                          type="number"
                          value={promoForm.discount_value}
                          onChange={(e) => setPromoForm({ ...promoForm, discount_value: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Maximum Discount (GHS)</Label>
                        <Input
                          type="number"
                          value={promoForm.maximum_discount}
                          onChange={(e) => setPromoForm({ ...promoForm, maximum_discount: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Minimum Order (GHS)</Label>
                        <Input
                          type="number"
                          value={promoForm.minimum_order}
                          onChange={(e) => setPromoForm({ ...promoForm, minimum_order: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Usage Limit</Label>
                        <Input
                          type="number"
                          value={promoForm.usage_limit}
                          onChange={(e) => setPromoForm({ ...promoForm, usage_limit: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Valid From</Label>
                        <Input
                          type="date"
                          value={promoForm.valid_from}
                          onChange={(e) => setPromoForm({ ...promoForm, valid_from: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Valid Until</Label>
                        <Input
                          type="date"
                          value={promoForm.valid_until}
                          onChange={(e) => setPromoForm({ ...promoForm, valid_until: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={promoForm.description}
                        onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })}
                        placeholder="Save 20% on your first order!"
                        rows={2}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsPromoDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreatePromoCode} disabled={isSaving}>
                      {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Create Promo
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {promoCodes.length === 0 ? (
                <div className="text-center py-12">
                  <Tag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-lg">No promo codes yet</h3>
                  <p className="text-muted-foreground mb-4">Create promo codes to attract customers</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead>Min Order</TableHead>
                      <TableHead>Usage</TableHead>
                      <TableHead>Valid Until</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {promoCodes.map((promo) => (
                      <TableRow key={promo.id}>
                        <TableCell className="font-mono font-bold">{promo.code}</TableCell>
                        <TableCell>
                          {promo.discount_type === "percentage" 
                            ? `${promo.discount_value}%` 
                            : `GHS ${promo.discount_value}`}
                        </TableCell>
                        <TableCell>GHS {promo.minimum_order || 0}</TableCell>
                        <TableCell>{promo.used_count} / {promo.usage_limit || "∞"}</TableCell>
                        <TableCell>{new Date(promo.valid_until).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge className={promo.is_active && new Date(promo.valid_until) > new Date() ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {promo.is_active && new Date(promo.valid_until) > new Date() ? "Active" : "Expired"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleDeletePromoCode(promo.id)} className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

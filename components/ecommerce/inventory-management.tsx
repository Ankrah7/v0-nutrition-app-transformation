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
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  BarChart3,
  Loader2,
  RefreshCw,
  Download,
  Upload,
  Eye,
  Archive,
  Star
} from "lucide-react"
import type { InventoryItem, Store, InventoryTransaction, StoreType } from "@/types/ecommerce"

interface InventoryManagementProps {
  storeId?: string
  storeType?: StoreType
}

const CATEGORIES = [
  "Grains & Cereals",
  "Legumes & Beans",
  "Vegetables",
  "Fruits",
  "Nuts & Seeds",
  "Dairy Alternatives",
  "Protein Foods",
  "Beverages",
  "Snacks",
  "Condiments & Sauces",
  "Prepared Meals",
  "Supplements",
  "Other"
]

const UNITS = ["kg", "g", "L", "ml", "piece", "pack", "bunch", "dozen", "serving", "portion"]

export default function InventoryManagement({ storeId, storeType }: InventoryManagementProps) {
  const supabase = createClient()
  const [items, setItems] = useState<InventoryItem[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [selectedStore, setSelectedStore] = useState<string>(storeId || "all")
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [stockFilter, setStockFilter] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isStockDialogOpen, setIsStockDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    barcode: "",
    description: "",
    category: "",
    unit: "piece",
    selling_price: 0,
    cost_price: 0,
    quantity_in_stock: 0,
    reorder_level: 10,
    is_perishable: false,
    expiry_date: "",
    is_available: true,
    is_featured: false,
    tags: [] as string[]
  })

  const [stockAdjustment, setStockAdjustment] = useState({
    quantity: 0,
    type: "adjustment" as "purchase" | "sale" | "adjustment" | "waste" | "return",
    notes: ""
  })

  useEffect(() => {
    fetchStores()
    fetchItems()
  }, [selectedStore, categoryFilter, stockFilter])

  const fetchStores = async () => {
    let query = supabase.from("stores").select("*").eq("is_active", true)
    if (storeType) query = query.in("type", storeType === "grocery" ? ["grocery", "hybrid"] : [storeType])
    if (storeId) query = query.eq("id", storeId)
    const { data } = await query.order("name")
    if (data) {
      setStores(data)
      if (data.length > 0 && (selectedStore === "all" || !data.some((store) => store.id === selectedStore))) {
        setSelectedStore(data[0].id)
      }
    }
  }

  const fetchItems = async () => {
    if (storeType && selectedStore === "all") {
      setItems([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      let query = supabase.from("inventory_items").select("*")
      
      if (selectedStore !== "all") {
        query = query.eq("store_id", selectedStore)
      }
      
      if (categoryFilter !== "all") {
        query = query.eq("category", categoryFilter)
      }
      
      if (stockFilter === "out") {
        query = query.eq("quantity_in_stock", 0)
      }
      
      query = query.order("name")
      
      const { data, error } = await query
      if (error) throw error
      const loadedItems = data || []
      setItems(
        stockFilter === "low"
          ? loadedItems.filter((item) => item.quantity_in_stock > 0 && item.quantity_in_stock <= item.reorder_level)
          : loadedItems,
      )
    } catch (error) {
      console.error("Error fetching inventory:", error)
      toast({ title: "Error", description: "Failed to load inventory", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddItem = async () => {
    if (!formData.name || !formData.category || !selectedStore || selectedStore === "all") {
      toast({ title: "Error", description: "Please fill in required fields and select a store", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const { error } = await supabase.from("inventory_items").insert({
        store_id: selectedStore,
        name: formData.name,
        sku: formData.sku || null,
        barcode: formData.barcode || null,
        description: formData.description || null,
        category: formData.category,
        unit: formData.unit,
        selling_price: formData.selling_price || 0,
        cost_price: formData.cost_price || null,
        quantity_in_stock: formData.quantity_in_stock || 0,
        reorder_level: formData.reorder_level || 10,
        is_perishable: formData.is_perishable || false,
        expiry_date: formData.expiry_date || null,
        is_available: formData.is_available ?? true,
        is_featured: formData.is_featured || false,
        tags: formData.tags && formData.tags.length > 0 ? formData.tags : null,
      })

      if (error) throw error
      
      toast({ title: "Success", description: "Item added to inventory" })
      setIsAddDialogOpen(false)
      resetForm()
      fetchItems()
    } catch (error: any) {
      console.error("Error adding item:", error)
      toast({ title: "Error", description: error?.message || "Failed to add item", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateItem = async () => {
    if (!selectedItem) return

    setIsSaving(true)
    try {
      const { error } = await supabase.from("inventory_items").update({
        name: formData.name,
        sku: formData.sku || null,
        barcode: formData.barcode || null,
        description: formData.description || null,
        category: formData.category,
        unit: formData.unit,
        selling_price: formData.selling_price || 0,
        cost_price: formData.cost_price || null,
        quantity_in_stock: formData.quantity_in_stock || 0,
        reorder_level: formData.reorder_level || 10,
        is_perishable: formData.is_perishable || false,
        expiry_date: formData.expiry_date || null,
        is_available: formData.is_available ?? true,
        is_featured: formData.is_featured || false,
        tags: formData.tags && formData.tags.length > 0 ? formData.tags : null,
        updated_at: new Date().toISOString()
      }).eq("id", selectedItem.id)

      if (error) throw error
      
      toast({ title: "Success", description: "Item updated successfully" })
      setIsEditDialogOpen(false)
      setSelectedItem(null)
      resetForm()
      fetchItems()
    } catch (error: any) {
      console.error("Error updating item:", error)
      toast({ title: "Error", description: error?.message || "Failed to update item", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleStockAdjustment = async () => {
    if (!selectedItem || stockAdjustment.quantity === 0) return

    setIsSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      // Create transaction record
      const { error: transactionError } = await supabase.from("inventory_transactions").insert({
        inventory_item_id: selectedItem.id,
        transaction_type: stockAdjustment.type,
        quantity: stockAdjustment.quantity,
        notes: stockAdjustment.notes || null,
        performed_by: user.id
      })
      if (transactionError) throw transactionError

      const newQuantity = selectedItem.quantity_in_stock + stockAdjustment.quantity
      const { error: inventoryError } = await supabase.from("inventory_items").update({
        quantity_in_stock: Math.max(0, newQuantity),
        updated_at: new Date().toISOString()
      }).eq("id", selectedItem.id)
      if (inventoryError) throw inventoryError

      toast({ title: "Success", description: "Stock adjusted successfully" })
      setIsStockDialogOpen(false)
      setSelectedItem(null)
      setStockAdjustment({ quantity: 0, type: "adjustment", notes: "" })
      fetchItems()
    } catch (error) {
      console.error("Error adjusting stock:", error)
      toast({ title: "Error", description: "Failed to adjust stock", variant: "destructive" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteItem = async (item: InventoryItem) => {
    if (!confirm(`Are you sure you want to delete "${item.name}"?`)) return

    try {
      const { error } = await supabase.from("inventory_items").delete().eq("id", item.id)
      if (error) throw error
      toast({ title: "Success", description: "Item deleted" })
      fetchItems()
    } catch (error) {
      console.error("Error deleting item:", error)
      toast({ title: "Error", description: "Failed to delete item", variant: "destructive" })
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      sku: "",
      barcode: "",
      description: "",
      category: "",
      unit: "piece",
      selling_price: 0,
      cost_price: 0,
      quantity_in_stock: 0,
      reorder_level: 10,
      is_perishable: false,
      expiry_date: "",
      is_available: true,
      is_featured: false,
      tags: []
    })
  }

  const openEditDialog = (item: InventoryItem) => {
    setSelectedItem(item)
    setFormData({
      name: item.name,
      sku: item.sku || "",
      barcode: item.barcode || "",
      description: item.description || "",
      category: item.category,
      unit: item.unit,
      selling_price: item.selling_price || 0,
      cost_price: item.cost_price || 0,
      quantity_in_stock: item.quantity_in_stock,
      reorder_level: item.reorder_level,
      is_perishable: item.is_perishable,
      expiry_date: item.expiry_date || "",
      is_available: item.is_available ?? true,
      is_featured: item.is_featured,
      tags: item.tags || []
    })
    setIsEditDialogOpen(true)
  }

  const openStockDialog = (item: InventoryItem) => {
    setSelectedItem(item)
    setStockAdjustment({ quantity: 0, type: "adjustment", notes: "" })
    setIsStockDialogOpen(true)
  }

  const filteredItems = items.filter(item => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return item.name.toLowerCase().includes(query) || 
             item.sku?.toLowerCase().includes(query) ||
             item.barcode?.toLowerCase().includes(query)
    }
    return true
  })

  const stats = {
    totalItems: items.length,
    lowStock: items.filter(i => i.quantity_in_stock > 0 && i.quantity_in_stock <= i.reorder_level).length,
    outOfStock: items.filter(i => i.quantity_in_stock === 0).length,
    totalValue: items.reduce((sum, i) => sum + (i.quantity_in_stock * (i.selling_price || 0)), 0)
  }

  const getStockBadge = (item: InventoryItem) => {
    if (item.quantity_in_stock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>
    }
    if (item.quantity_in_stock <= item.reorder_level) {
      return <Badge variant="secondary" className="bg-amber-100 text-amber-800">Low Stock</Badge>
    }
    return <Badge variant="secondary" className="bg-green-100 text-green-800">In Stock</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="text-2xl font-bold">{stats.totalItems}</p>
              </div>
              <Package className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock</p>
                <p className="text-2xl font-bold text-amber-600">{stats.lowStock}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">{stats.outOfStock}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold text-green-600">GHS {stats.totalValue.toFixed(2)}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, SKU, or barcode..."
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
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Stock Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stock</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => fetchItems()} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2" disabled={selectedStore === "all"}>
                  <Plus className="h-4 w-4" />
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Inventory Item</DialogTitle>
                  <DialogDescription>Add a new product to your inventory</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Product Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sku">SKU</Label>
                      <Input
                        id="sku"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="barcode">Barcode</Label>
                      <Input
                        id="barcode"
                        value={formData.barcode}
                        onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">Unit</Label>
                      <Select value={formData.unit} onValueChange={(v) => setFormData({ ...formData, unit: v })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {UNITS.map(unit => (
                            <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
<Label htmlFor="selling_price">Selling Price (GHS) *</Label>
              <Input
                id="selling_price"
                type="number"
                step="0.01"
                value={formData.selling_price}
                onChange={(e) => setFormData({ ...formData, selling_price: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cost_price">Cost Price (GHS)</Label>
                      <Input
                        id="cost_price"
                        type="number"
                        step="0.01"
                        value={formData.cost_price}
                        onChange={(e) => setFormData({ ...formData, cost_price: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Initial Stock</Label>
                      <Input
                        id="quantity"
                        type="number"
                        value={formData.quantity_in_stock}
                        onChange={(e) => setFormData({ ...formData, quantity_in_stock: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reorder_level">Reorder Level</Label>
                    <Input
                      id="reorder_level"
                      type="number"
                      value={formData.reorder_level}
                      onChange={(e) => setFormData({ ...formData, reorder_level: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.is_perishable}
                        onCheckedChange={(v) => setFormData({ ...formData, is_perishable: v })}
                      />
                      <Label>Perishable</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.is_featured}
                        onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
                      />
                      <Label>Featured</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.is_available}
                        onCheckedChange={(v) => setFormData({ ...formData, is_available: v })}
                      />
                      <Label>Available</Label>
                    </div>
                  </div>
                  {formData.is_perishable && (
                    <div className="space-y-2">
                      <Label htmlFor="expiry_date">Expiry Date</Label>
                      <Input
                        id="expiry_date"
                        type="date"
                        value={formData.expiry_date}
                        onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                      />
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddItem} disabled={isSaving}>
                    {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Add Item
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
          <CardDescription>{filteredItems.length} items found</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium text-lg">No items found</h3>
              <p className="text-muted-foreground">Add items to your inventory to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {item.is_featured && <Star className="h-4 w-4 text-amber-500 fill-amber-500" />}
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{item.unit}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>{item.sku || "-"}</TableCell>
                      <TableCell className="text-right">GHS {(item.selling_price || 0).toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <span className={item.quantity_in_stock <= item.reorder_level ? "text-amber-600 font-medium" : ""}>
                          {item.quantity_in_stock}
                        </span>
                      </TableCell>
                      <TableCell>{getStockBadge(item)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openStockDialog(item)} title="Adjust Stock">
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(item)} title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(item)} title="Delete" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription>Update product details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Product Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category *</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
<Label htmlFor="edit-selling_price">Selling Price (GHS)</Label>
              <Input
                id="edit-selling_price"
                type="number"
                step="0.01"
                value={formData.selling_price}
                onChange={(e) => setFormData({ ...formData, selling_price: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-cost_price">Cost Price (GHS)</Label>
                <Input
                  id="edit-cost_price"
                  type="number"
                  step="0.01"
                  value={formData.cost_price}
                  onChange={(e) => setFormData({ ...formData, cost_price: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-reorder_level">Reorder Level</Label>
                <Input
                  id="edit-reorder_level"
                  type="number"
                  value={formData.reorder_level}
                  onChange={(e) => setFormData({ ...formData, reorder_level: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_featured}
                  onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
                />
                <Label>Featured</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_available}
                  onCheckedChange={(v) => setFormData({ ...formData, is_available: v })}
                />
                <Label>Available</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateItem} disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stock Adjustment Dialog */}
      <Dialog open={isStockDialogOpen} onOpenChange={setIsStockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
            <DialogDescription>
              {selectedItem?.name} - Current stock: {selectedItem?.quantity_in_stock}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Adjustment Type</Label>
              <Select value={stockAdjustment.type} onValueChange={(v: any) => setStockAdjustment({ ...stockAdjustment, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="purchase">Purchase (Add Stock)</SelectItem>
                  <SelectItem value="sale">Sale (Remove Stock)</SelectItem>
                  <SelectItem value="adjustment">Manual Adjustment</SelectItem>
                  <SelectItem value="waste">Waste/Damage</SelectItem>
                  <SelectItem value="return">Customer Return</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input
                type="number"
                value={stockAdjustment.quantity}
                onChange={(e) => setStockAdjustment({ ...stockAdjustment, quantity: parseInt(e.target.value) || 0 })}
                placeholder={stockAdjustment.type === "sale" || stockAdjustment.type === "waste" ? "Enter negative value" : "Enter quantity"}
              />
              <p className="text-xs text-muted-foreground">
                Use positive numbers to add stock, negative to remove
              </p>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={stockAdjustment.notes}
                onChange={(e) => setStockAdjustment({ ...stockAdjustment, notes: e.target.value })}
                placeholder="Reason for adjustment..."
                rows={2}
              />
            </div>
            {selectedItem && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm">
                  New stock level: <span className="font-bold">{Math.max(0, selectedItem.quantity_in_stock + stockAdjustment.quantity)}</span>
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStockDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleStockAdjustment} disabled={isSaving || stockAdjustment.quantity === 0}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Apply Adjustment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2, Plus, RefreshCw, ToggleRight } from "lucide-react"

interface OrderingMethod {
  id: string
  name: string
  display_name: string
  description: string | null
  icon_name: string | null
  method_type: string
  is_enabled: boolean
  display_order: number
  config: Record<string, any>
  created_at: string
}

interface OrderingMethodsAdminProps {
  methods: OrderingMethod[]
  onRefresh: () => void
  toast: any
}

export function OrderingMethodsAdmin({ methods, onRefresh, toast }: OrderingMethodsAdminProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [formData, setFormData] = useState<Partial<OrderingMethod>>({})
  const [isLoading, setIsLoading] = useState(false)

  const handleAddNew = () => {
    setFormData({
      name: "",
      display_name: "",
      description: "",
      icon_name: "",
      method_type: "external",
      is_enabled: true,
      display_order: (methods?.length || 0) + 1,
      config: {}
    })
    setIsAddingNew(true)
  }

  const handleEdit = (method: OrderingMethod) => {
    setFormData(method)
    setEditingId(method.id)
  }

  const handleSave = async () => {
    try {
      setIsLoading(true)
      const method = editingId ? "PUT" : "POST"
      const response = await fetch("/api/ordering-methods", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      })

      if (!response.ok) throw new Error("Failed to save")

      toast({
        title: "Success",
        description: `Ordering method ${editingId ? "updated" : "created"} successfully`,
      })

      setEditingId(null)
      setIsAddingNew(false)
      setFormData({})
      onRefresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save ordering method",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleEnabled = async (method: OrderingMethod) => {
    try {
      const response = await fetch("/api/ordering-methods", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...method, is_enabled: !method.is_enabled })
      })

      if (!response.ok) throw new Error("Failed to update")

      toast({
        title: "Success",
        description: `Method ${!method.is_enabled ? "enabled" : "disabled"}`,
      })
      onRefresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update method",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return

    try {
      const response = await fetch(`/api/ordering-methods?id=${id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete")

      toast({
        title: "Success",
        description: "Ordering method deleted",
      })
      onRefresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete method",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Ordering Methods</h2>
          <p className="text-sm text-muted-foreground">Manage available ordering methods for customers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
          <Button size="sm" onClick={handleAddNew}>
            <Plus className="h-4 w-4 mr-1" />
            Add Method
          </Button>
        </div>
      </div>

      {/* Form for Add/Edit */}
      {(isAddingNew || editingId) && (
        <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30">
          <CardHeader>
            <CardTitle className="text-lg">{editingId ? "Edit" : "Add New"} Ordering Method</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Method Name</label>
                <Input
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., whatsapp"
                  disabled={!!editingId}
                  readOnly={!!editingId}
                  className={editingId ? "opacity-60 cursor-not-allowed" : ""}
                />
                {editingId && <p className="text-xs text-muted-foreground mt-1">Method name cannot be changed</p>}
              </div>
              <div>
                <label className="text-sm font-medium">Display Name</label>
                <Input
                  value={formData.display_name || ""}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  placeholder="e.g., WhatsApp"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Input
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Icon</label>
                <Input
                  value={formData.icon_name || ""}
                  onChange={(e) => setFormData({ ...formData, icon_name: e.target.value })}
                  placeholder="lucide icon name"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Type</label>
                <Select value={formData.method_type || "external"} onValueChange={(v) => setFormData({ ...formData, method_type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="direct">Direct</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                    <SelectItem value="external">External</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Display Order</label>
                <Input
                  type="number"
                  value={formData.display_order || 0}
                  onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={isLoading}>
                {isLoading ? "Saving..." : "Save"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setEditingId(null)
                  setIsAddingNew(false)
                  setFormData({})
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Methods List */}
      <div className="space-y-3">
        {methods?.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No ordering methods found
            </CardContent>
          </Card>
        ) : (
          methods
            ?.sort((a, b) => a.display_order - b.display_order)
            .map((method) => (
              <Card key={method.id} className={method.is_enabled ? "" : "opacity-60"}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{method.display_name}</h3>
                        <Badge variant={method.is_enabled ? "default" : "secondary"}>
                          {method.is_enabled ? "Enabled" : "Disabled"}
                        </Badge>
                        <Badge variant="outline">{method.method_type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{method.description}</p>
                      <div className="text-xs text-muted-foreground mt-2">
                        <span>Name: {method.name}</span>
                        {method.icon_name && <span> • Icon: {method.icon_name}</span>}
                        <span> • Order: {method.display_order}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleEnabled(method)}
                      >
                        <ToggleRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(method)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(method.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
        )}
      </div>
    </div>
  )
}

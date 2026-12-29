"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Loader2 } from "lucide-react"

interface OrderingMethod {
  id: string
  name: string
  display_name: string
  description: string | null
  is_enabled: boolean
  config: Record<string, any>
}

interface OrderingMethodSelectorProps {
  value: string
  onChange: (method: string) => void
  disabled?: boolean
  autoSavePreference?: boolean
}

export function OrderingMethodSelector({ value, onChange, disabled = false, autoSavePreference = true }: OrderingMethodSelectorProps) {
  const supabase = createClient()
  const [methods, setMethods] = useState<OrderingMethod[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    fetchOrderingMethods()
  }, [])

  useEffect(() => {
    if (value && autoSavePreference) {
      savePreference(value)
    }
  }, [value])

  const fetchOrderingMethods = async () => {
    try {
      const { data, error } = await supabase
        .from("ordering_methods")
        .select("*")
        .eq("is_enabled", true)
        .order("display_order", { ascending: true })

      if (error) throw error
      setMethods(data || [])

      // Set default method if none selected
      if (!value && data && data.length > 0) {
        onChange(data[0].name)
      }
    } catch (error) {
      console.error("[v0] Error fetching ordering methods:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const savePreference = async (method: string) => {
    try {
      setIsSaving(true)
      const response = await fetch("/api/user-preferences/ordering-method", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordering_method: method }),
      })

      if (!response.ok) {
        console.error("[v0] Failed to save ordering method preference")
      }
    } catch (error) {
      console.error("[v0] Error saving preference:", error)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>How would you like to order?</CardTitle>
          <CardDescription>Select your preferred ordering method</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  if (methods.length === 0) {
    return null
  }

  // Show only one option as static display (no selection needed)
  if (methods.length === 1) {
    const method = methods[0]
    return (
      <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
        <CardHeader>
          <CardTitle className="text-lg">How to Order</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold text-foreground">{method.display_name}</p>
              {method.description && (
                <p className="text-sm text-muted-foreground">{method.description}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Show multiple options with radio selection
  return (
    <Card>
      <CardHeader>
        <CardTitle>How would you like to order?</CardTitle>
        <CardDescription>Select your preferred ordering method</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup value={value} onValueChange={onChange} disabled={disabled || isSaving}>
          <div className="space-y-3">
            {methods.map((method) => (
              <div key={method.id} className="flex items-center gap-3 p-3 rounded-lg border border-input hover:bg-accent cursor-pointer transition-colors">
                <RadioGroupItem value={method.name} id={`method-${method.name}`} />
                <Label 
                  htmlFor={`method-${method.name}`}
                  className="flex-1 cursor-pointer"
                >
                  <p className="font-semibold">{method.display_name}</p>
                  {method.description && (
                    <p className="text-sm text-muted-foreground">{method.description}</p>
                  )}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </CardContent>
    </Card>
  )
}

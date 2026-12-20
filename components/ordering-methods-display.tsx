"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  ShoppingCart,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  Loader2,
  ExternalLink,
} from "lucide-react"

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
}

const iconMap: Record<string, React.ReactNode> = {
  ShoppingCart: <ShoppingCart className="h-5 w-5" />,
  MessageCircle: <MessageCircle className="h-5 w-5" />,
  Mail: <Mail className="h-5 w-5" />,
  Phone: <Phone className="h-5 w-5" />,
  MapPin: <MapPin className="h-5 w-5" />,
}

export function OrderingMethodsDisplay() {
  const [methods, setMethods] = useState<OrderingMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null)

  useEffect(() => {
    fetchOrderingMethods()
  }, [])

  const fetchOrderingMethods = async () => {
    try {
      const response = await fetch("/api/ordering-methods?enabledOnly=true")
      if (response.ok) {
        const data = await response.json()
        setMethods(data.methods || [])
        if (data.methods?.length > 0) {
          setSelectedMethod(data.methods[0].name)
        }
      }
    } catch (error) {
      console.error("[v0] Error fetching ordering methods:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-green-600" />
      </div>
    )
  }

  if (methods.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          No ordering methods available at the moment
        </CardContent>
      </Card>
    )
  }

  const selected = methods.find((m) => m.name === selectedMethod)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Choose Your Ordering Method</h2>
        <p className="text-muted-foreground">Select your preferred way to place an order with us</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {methods.map((method) => (
          <Card
            key={method.id}
            className={`cursor-pointer transition-all ${
              selectedMethod === method.name
                ? "border-green-600 dark:border-green-500 ring-2 ring-green-600/50"
                : "hover:border-green-300 dark:hover:border-green-700"
            }`}
            onClick={() => setSelectedMethod(method.name)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                    {iconMap[method.icon_name || ""] || (
                      <ShoppingCart className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{method.display_name}</CardTitle>
                    <CardDescription className="text-sm mt-1">
                      {method.description}
                    </CardDescription>
                  </div>
                </div>
                {selectedMethod === method.name && (
                  <Badge className="bg-green-600 dark:bg-green-600">Selected</Badge>
                )}
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      {selected && (
        <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20">
          <CardHeader>
            <CardTitle className="text-lg">Order via {selected.display_name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-foreground">{selected.description}</p>
            
            {selected.name === "cart" && (
              <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => window.location.href = selected.config.checkout_url || "/shop/checkout"}>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Proceed to Checkout
              </Button>
            )}

            {selected.name === "whatsapp" && selected.config.phone_number && (
              <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                <a href={`https://wa.me/${selected.config.phone_number.replace(/\D/g, "")}?text=${encodeURIComponent(selected.config.message_template || "I would like to place an order")}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Send WhatsApp Message
                  <ExternalLink className="h-4 w-4 ml-2" />
                </a>
              </Button>
            )}

            {selected.name === "email" && selected.config.email_address && (
              <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                <a href={`mailto:${selected.config.email_address}?subject=New Order Request`}>
                  <Mail className="h-4 w-4 mr-2" />
                  Send Email
                </a>
              </Button>
            )}

            {selected.name === "phone" && selected.config.phone_number && (
              <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                <a href={`tel:${selected.config.phone_number}`}>
                  <Phone className="h-4 w-4 mr-2" />
                  Call Us: {selected.config.phone_number}
                </a>
              </Button>
            )}

            {selected.name === "in_person" && (
              <div className="space-y-3">
                <p className="text-sm font-medium">Visit us in person to place your order</p>
                {selected.config.location_address && (
                  <p className="text-sm text-muted-foreground">{selected.config.location_address}</p>
                )}
                {selected.config.location_hours && (
                  <p className="text-sm text-muted-foreground">Hours: {selected.config.location_hours}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

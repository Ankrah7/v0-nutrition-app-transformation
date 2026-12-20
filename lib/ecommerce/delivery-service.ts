import { createClient } from "@/lib/supabase/client"
import type { Order, DeliveryStatus, DeliveryTracking } from "@/types/ecommerce"

// Delivery Provider Configuration
export interface DeliveryProvider {
  id: string
  name: string
  type: "internal" | "external"
  apiEndpoint?: string
  apiKey?: string
  supportedAreas: string[]
  baseFee: number
  perKmRate: number
  estimatedTime: number // minutes
}

// Available delivery providers in Ghana
export const DELIVERY_PROVIDERS: DeliveryProvider[] = [
  {
    id: "internal",
    name: "VitaVege Delivery",
    type: "internal",
    supportedAreas: ["Accra", "Tema", "Kumasi", "Takoradi", "Cape Coast"],
    baseFee: 5,
    perKmRate: 1.5,
    estimatedTime: 45
  },
  {
    id: "glovo",
    name: "Glovo Ghana",
    type: "external",
    apiEndpoint: "https://api.glovoapp.com",
    supportedAreas: ["Accra", "Tema"],
    baseFee: 10,
    perKmRate: 2,
    estimatedTime: 30
  },
  {
    id: "bolt_food",
    name: "Bolt Food",
    type: "external",
    apiEndpoint: "https://food-api.bolt.eu",
    supportedAreas: ["Accra", "Tema", "Kumasi"],
    baseFee: 8,
    perKmRate: 1.8,
    estimatedTime: 35
  }
]

export interface DeliveryRequest {
  orderId: string
  storeAddress: {
    lat: number
    lng: number
    address: string
  }
  customerAddress: {
    lat: number
    lng: number
    address: string
    instructions?: string
  }
  customerPhone: string
  customerName: string
  items: { name: string; quantity: number }[]
  orderValue: number
  preferredProvider?: string
}

export interface DeliveryResponse {
  success: boolean
  deliveryId?: string
  trackingUrl?: string
  estimatedTime?: number
  fee?: number
  driverInfo?: {
    name: string
    phone: string
    photo?: string
    vehicleType: string
    vehicleNumber: string
  }
  message: string
}

// Delivery Service Class
export class DeliveryService {
  private supabase = createClient()

  // Calculate delivery fee based on distance
  calculateDeliveryFee(distanceKm: number, provider: DeliveryProvider): number {
    return provider.baseFee + (distanceKm * provider.perKmRate)
  }

  // Estimate delivery time
  estimateDeliveryTime(distanceKm: number, provider: DeliveryProvider): number {
    // Base time + extra time based on distance
    return provider.estimatedTime + Math.ceil(distanceKm * 3) // ~3 min per km
  }

  // Get available providers for an area
  getAvailableProviders(city: string): DeliveryProvider[] {
    return DELIVERY_PROVIDERS.filter(p => 
      p.supportedAreas.some(area => area.toLowerCase() === city.toLowerCase())
    )
  }

  // Request delivery
  async requestDelivery(request: DeliveryRequest): Promise<DeliveryResponse> {
    try {
      // Calculate distance (simplified - in production use Maps API)
      const distanceKm = this.calculateDistance(
        request.storeAddress.lat,
        request.storeAddress.lng,
        request.customerAddress.lat,
        request.customerAddress.lng
      )

      // Get provider
      const provider = DELIVERY_PROVIDERS.find(p => p.id === request.preferredProvider) 
        || DELIVERY_PROVIDERS.find(p => p.id === "internal")!

      const fee = this.calculateDeliveryFee(distanceKm, provider)
      const estimatedMinutes = this.estimateDeliveryTime(distanceKm, provider)
      const estimatedDeliveryTime = new Date(Date.now() + estimatedMinutes * 60 * 1000)

      // Create delivery tracking record
      const { data: delivery, error } = await this.supabase
        .from("delivery_tracking")
        .insert({
          order_id: request.orderId,
          status: "pending",
          notes: JSON.stringify({
            provider: provider.id,
            distance: distanceKm,
            fee,
            estimatedMinutes,
            customerAddress: request.customerAddress,
            storeAddress: request.storeAddress
          })
        })
        .select()
        .single()

      if (error) throw error

      // Update order with delivery info
      await this.supabase
        .from("orders")
        .update({
          delivery_fee: fee,
          estimated_delivery_time: estimatedDeliveryTime.toISOString()
        })
        .eq("id", request.orderId)

      // For external providers, would call their API here
      if (provider.type === "external") {
        // Example Glovo integration:
        /*
        const response = await fetch(`${provider.apiEndpoint}/v1/deliveries`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${provider.apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            pickup: request.storeAddress,
            dropoff: request.customerAddress,
            recipient: {
              name: request.customerName,
              phone: request.customerPhone
            },
            items: request.items,
            orderValue: request.orderValue
          })
        })
        */
      }

      return {
        success: true,
        deliveryId: delivery.id,
        estimatedTime: estimatedMinutes,
        fee,
        message: `Delivery requested. Estimated arrival in ${estimatedMinutes} minutes.`
      }
    } catch (error: any) {
      console.error("Delivery request error:", error)
      return { success: false, message: error.message || "Failed to request delivery" }
    }
  }

  // Assign driver to delivery
  async assignDriver(deliveryId: string, driverInfo: {
    name: string
    phone: string
    photoUrl?: string
    vehicleType: string
    vehicleNumber: string
  }): Promise<DeliveryResponse> {
    try {
      const { data, error } = await this.supabase
        .from("delivery_tracking")
        .update({
          driver_name: driverInfo.name,
          driver_phone: driverInfo.phone,
          driver_photo_url: driverInfo.photoUrl,
          vehicle_type: driverInfo.vehicleType,
          vehicle_number: driverInfo.vehicleNumber,
          status: "assigned"
        })
        .eq("id", deliveryId)
        .select()
        .single()

      if (error) throw error

      // Update order status
      const order = await this.getOrderByDelivery(deliveryId)
      if (order) {
        await this.supabase
          .from("orders")
          .update({ status: "out_for_delivery" })
          .eq("id", order.id)

        // Create notification
        await this.createDeliveryNotification(order.id, "out_for_delivery", 
          `Your order is on its way! ${driverInfo.name} is delivering your order.`)
      }

      return {
        success: true,
        deliveryId,
        driverInfo: {
          name: driverInfo.name,
          phone: driverInfo.phone,
          photo: driverInfo.photoUrl,
          vehicleType: driverInfo.vehicleType,
          vehicleNumber: driverInfo.vehicleNumber
        },
        message: "Driver assigned successfully"
      }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to assign driver" }
    }
  }

  // Update delivery status
  async updateDeliveryStatus(deliveryId: string, status: DeliveryStatus, location?: { lat: number; lng: number }): Promise<DeliveryResponse> {
    try {
      const updateData: any = { status }
      
      if (location) {
        updateData.current_location = location
      }

      if (status === "picked_up") {
        updateData.picked_up_at = new Date().toISOString()
      } else if (status === "delivered") {
        updateData.delivered_at = new Date().toISOString()
      }

      const { error } = await this.supabase
        .from("delivery_tracking")
        .update(updateData)
        .eq("id", deliveryId)

      if (error) throw error

      // Update order status accordingly
      const order = await this.getOrderByDelivery(deliveryId)
      if (order) {
        let orderStatus = order.status
        if (status === "delivered") {
          orderStatus = "delivered"
        } else if (status === "in_transit" || status === "picked_up") {
          orderStatus = "out_for_delivery"
        }

        await this.supabase
          .from("orders")
          .update({ status: orderStatus })
          .eq("id", order.id)

        // Create notification
        const messages: Record<DeliveryStatus, string> = {
          pending: "Waiting for driver assignment",
          assigned: "A driver has been assigned to your order",
          picked_up: "Your order has been picked up and is on its way",
          in_transit: "Your order is on its way to you",
          delivered: "Your order has been delivered. Enjoy!",
          failed: "Delivery attempt failed. We'll contact you shortly."
        }

        await this.createDeliveryNotification(order.id, status, messages[status])
      }

      return { success: true, deliveryId, message: `Delivery status updated to ${status}` }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to update status" }
    }
  }

  // Update driver location
  async updateDriverLocation(deliveryId: string, lat: number, lng: number): Promise<void> {
    await this.supabase
      .from("delivery_tracking")
      .update({ current_location: { lat, lng } })
      .eq("id", deliveryId)
  }

  // Upload delivery proof
  async uploadDeliveryProof(deliveryId: string, proofUrl: string): Promise<DeliveryResponse> {
    try {
      await this.supabase
        .from("delivery_tracking")
        .update({ 
          delivery_proof_url: proofUrl,
          status: "delivered",
          delivered_at: new Date().toISOString()
        })
        .eq("id", deliveryId)

      const order = await this.getOrderByDelivery(deliveryId)
      if (order) {
        await this.supabase
          .from("orders")
          .update({ status: "delivered" })
          .eq("id", order.id)
      }

      return { success: true, deliveryId, message: "Delivery completed with proof" }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to upload proof" }
    }
  }

  // Get delivery tracking info
  async getDeliveryTracking(orderId: string): Promise<DeliveryTracking | null> {
    const { data } = await this.supabase
      .from("delivery_tracking")
      .select("*")
      .eq("order_id", orderId)
      .single()

    return data
  }

  // Helper: Get order by delivery ID
  private async getOrderByDelivery(deliveryId: string): Promise<Order | null> {
    const { data } = await this.supabase
      .from("delivery_tracking")
      .select("order_id")
      .eq("id", deliveryId)
      .single()

    if (!data) return null

    const { data: order } = await this.supabase
      .from("orders")
      .select("*")
      .eq("id", data.order_id)
      .single()

    return order
  }

  // Helper: Calculate distance using Haversine formula
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371 // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1)
    const dLng = this.toRad(lng2 - lng1)
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * 
      Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180)
  }

  // Create delivery notification
  private async createDeliveryNotification(orderId: string, type: string, message: string): Promise<void> {
    const { data: order } = await this.supabase
      .from("orders")
      .select("customer:customers(user_id, email, phone)")
      .eq("id", orderId)
      .single()

    if (!order?.customer) return

    await this.supabase.from("order_notifications").insert({
      order_id: orderId,
      notification_type: type as any,
      channel: "push",
      recipient: (order.customer as any).user_id || (order.customer as any).email,
      message,
      status: "pending"
    })
  }
}

// Singleton instance
export const deliveryService = new DeliveryService()

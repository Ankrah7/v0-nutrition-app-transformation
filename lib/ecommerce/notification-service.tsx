import { createClient } from "@/lib/supabase/client"
import type { Order, OrderStatus } from "@/types/ecommerce"

// Notification channels
export type NotificationChannel = "push" | "sms" | "email" | "whatsapp"

export interface NotificationTemplate {
  type: string
  title: string
  body: string
  channels: NotificationChannel[]
}

// Notification templates for different order events
export const ORDER_NOTIFICATION_TEMPLATES: Record<string, NotificationTemplate> = {
  order_placed: {
    type: "order_placed",
    title: "Order Confirmed",
    body: "Your order #{orderNumber} has been placed successfully. Total: GHS {total}",
    channels: ["push", "sms", "email"]
  },
  order_confirmed: {
    type: "order_confirmed", 
    title: "Order Confirmed",
    body: "Great news! Your order #{orderNumber} has been confirmed and will be prepared soon.",
    channels: ["push"]
  },
  preparing: {
    type: "preparing",
    title: "Preparing Your Order",
    body: "Your order #{orderNumber} is being prepared. We'll notify you when it's ready!",
    channels: ["push"]
  },
  ready: {
    type: "ready",
    title: "Order Ready",
    body: "Your order #{orderNumber} is ready for {orderType}!",
    channels: ["push", "sms"]
  },
  out_for_delivery: {
    type: "out_for_delivery",
    title: "On Its Way!",
    body: "Your order #{orderNumber} is out for delivery. {driverName} is bringing your order.",
    channels: ["push", "sms", "whatsapp"]
  },
  delivered: {
    type: "delivered",
    title: "Order Delivered",
    body: "Your order #{orderNumber} has been delivered. Enjoy your meal! Rate your experience.",
    channels: ["push", "email"]
  },
  cancelled: {
    type: "cancelled",
    title: "Order Cancelled",
    body: "Your order #{orderNumber} has been cancelled. {reason}",
    channels: ["push", "sms", "email"]
  },
  refunded: {
    type: "refunded",
    title: "Refund Processed",
    body: "Your refund of GHS {amount} for order #{orderNumber} has been processed.",
    channels: ["push", "email"]
  }
}

// Admin notification templates
export const ADMIN_NOTIFICATION_TEMPLATES: Record<string, NotificationTemplate> = {
  new_order: {
    type: "new_order",
    title: "New Order Received",
    body: "New order #{orderNumber} from {customerName}. Total: GHS {total}",
    channels: ["push"]
  },
  low_stock: {
    type: "low_stock",
    title: "Low Stock Alert",
    body: "{itemName} is running low. Current stock: {quantity}",
    channels: ["push", "email"]
  },
  payment_received: {
    type: "payment_received",
    title: "Payment Received",
    body: "Payment of GHS {amount} received for order #{orderNumber}",
    channels: ["push"]
  },
  delivery_issue: {
    type: "delivery_issue",
    title: "Delivery Issue",
    body: "Delivery issue reported for order #{orderNumber}: {issue}",
    channels: ["push", "sms"]
  }
}

export interface NotificationPayload {
  userId?: string
  email?: string
  phone?: string
  template: string
  variables: Record<string, string | number>
  channels?: NotificationChannel[]
  data?: Record<string, any>
}

export class NotificationService {
  private supabase = createClient()

  // Send notification based on template
  async sendNotification(payload: NotificationPayload): Promise<{ success: boolean; message: string }> {
    try {
      const template = ORDER_NOTIFICATION_TEMPLATES[payload.template] || ADMIN_NOTIFICATION_TEMPLATES[payload.template]
      
      if (!template) {
        return { success: false, message: "Template not found" }
      }

      const channels = payload.channels || template.channels
      const message = this.interpolateTemplate(template.body, payload.variables)
      const title = this.interpolateTemplate(template.title, payload.variables)

      const results = await Promise.all(
        channels.map(channel => this.sendToChannel(channel, {
          userId: payload.userId,
          email: payload.email,
          phone: payload.phone,
          title,
          message,
          data: payload.data
        }))
      )

      const allSuccessful = results.every(r => r.success)
      
      return {
        success: allSuccessful,
        message: allSuccessful ? "Notifications sent" : "Some notifications failed"
      }
    } catch (error: any) {
      console.error("Notification error:", error)
      return { success: false, message: error.message || "Failed to send notification" }
    }
  }

  // Send to specific channel
  private async sendToChannel(
    channel: NotificationChannel,
    payload: { userId?: string; email?: string; phone?: string; title: string; message: string; data?: any }
  ): Promise<{ success: boolean }> {
    try {
      switch (channel) {
        case "push":
          return this.sendPushNotification(payload)
        case "sms":
          return this.sendSMS(payload)
        case "email":
          return this.sendEmail(payload)
        case "whatsapp":
          return this.sendWhatsApp(payload)
        default:
          return { success: false }
      }
    } catch (error) {
      console.error(`Failed to send ${channel} notification:`, error)
      return { success: false }
    }
  }

  // Send push notification using Firebase
  private async sendPushNotification(payload: { userId?: string; title: string; message: string; data?: any }): Promise<{ success: boolean }> {
    if (!payload.userId) return { success: false }

    // Get user's FCM token
    const { data: profile } = await this.supabase
      .from("profiles")
      .select("fcm_token")
      .eq("id", payload.userId)
      .single()

    if (!profile?.fcm_token) {
      return { success: false }
    }

    // Send via Firebase Admin SDK
    // This would be done server-side via API route
    try {
      await fetch("/api/notifications/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: profile.fcm_token,
          title: payload.title,
          body: payload.message,
          data: payload.data
        })
      })
      return { success: true }
    } catch (error) {
      console.error("Push notification error:", error)
      return { success: false }
    }
  }

  // Send SMS via Hubtel
  private async sendSMS(payload: { phone?: string; message: string }): Promise<{ success: boolean }> {
    if (!payload.phone) return { success: false }

    // Format phone for Ghana
    const phone = this.formatGhanaPhone(payload.phone)

    try {
      // Send via Hubtel SMS API route
      const response = await fetch("/api/sms/hubtel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: phone,
          message: payload.message,
          from: "VitaVege"
        })
      })

      const result = await response.json()
      
      if (!result.success) {
        console.error("[SMS] Hubtel error:", result.error)
        return { success: false }
      }

      console.log(`[SMS] Sent to ${phone} via Hubtel`)
      return { success: true }
    } catch (error) {
      console.error("[SMS] Failed to send:", error)
      return { success: false }
    }
  }

  // Send Email
  private async sendEmail(payload: { email?: string; title: string; message: string }): Promise<{ success: boolean }> {
    if (!payload.email) return { success: false }

    // Integration with email providers (Resend, SendGrid, etc.)
    /*
    await fetch("/api/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: payload.email,
        subject: payload.title,
        html: this.generateEmailHTML(payload.title, payload.message)
      })
    })
    */

    console.log(`Email to ${payload.email}: ${payload.title}`)
    return { success: true }
  }

  // Send WhatsApp message
  private async sendWhatsApp(payload: { phone?: string; message: string }): Promise<{ success: boolean }> {
    if (!payload.phone) return { success: false }

    const phone = this.formatGhanaPhone(payload.phone)

    // Integration with WhatsApp Business API
    /*
    await fetch(`https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: phone,
        type: "text",
        text: { body: payload.message }
      })
    })
    */

    console.log(`WhatsApp to ${phone}: ${payload.message}`)
    return { success: true }
  }

  // Send order status update notification
  async sendOrderStatusNotification(order: Order, newStatus: OrderStatus, additionalData?: Record<string, string>): Promise<void> {
    const { data: customer } = await this.supabase
      .from("customers")
      .select("*")
      .eq("id", order.customer_id)
      .single()

    if (!customer) return

    await this.sendNotification({
      userId: customer.user_id || undefined,
      email: customer.email,
      phone: customer.phone || undefined,
      template: newStatus,
      variables: {
        orderNumber: order.order_number,
        total: order.total_amount.toFixed(2),
        orderType: order.order_type === "delivery" ? "delivery" : "pickup",
        ...additionalData
      }
    })

    // Store notification record
    await this.supabase.from("order_notifications").insert({
      order_id: order.id,
      notification_type: newStatus,
      channel: "push",
      recipient: customer.user_id || customer.email,
      message: ORDER_NOTIFICATION_TEMPLATES[newStatus]?.body || `Order status: ${newStatus}`,
      status: "sent",
      sent_at: new Date().toISOString()
    })
  }

  // Send admin notification for new order
  async notifyAdminNewOrder(order: Order): Promise<void> {
    // Get store managers
    const { data: roles } = await this.supabase
      .from("ecommerce_roles")
      .select("user_id")
      .or(`role.eq.super_admin,role.eq.store_manager,role.eq.order_manager`)
      .eq("is_active", true)
      .or(order.store_id ? `store_id.eq.${order.store_id},store_id.is.null` : "store_id.is.null")

    if (!roles?.length) return

    const { data: customer } = await this.supabase
      .from("customers")
      .select("first_name, last_name")
      .eq("id", order.customer_id)
      .single()

    for (const role of roles) {
      await this.sendNotification({
        userId: role.user_id,
        template: "new_order",
        variables: {
          orderNumber: order.order_number,
          customerName: customer ? `${customer.first_name} ${customer.last_name}` : "Customer",
          total: order.total_amount.toFixed(2)
        }
      })
    }
  }

  // Send low stock alert
  async sendLowStockAlert(itemName: string, quantity: number, storeId?: string): Promise<void> {
    const { data: roles } = await this.supabase
      .from("ecommerce_roles")
      .select("user_id")
      .or("role.eq.super_admin,role.eq.store_manager,role.eq.inventory_manager")
      .eq("is_active", true)

    if (!roles?.length) return

    for (const role of roles) {
      await this.sendNotification({
        userId: role.user_id,
        template: "low_stock",
        variables: { itemName, quantity: quantity.toString() }
      })
    }
  }

  // Helper: Interpolate template variables
  private interpolateTemplate(template: string, variables: Record<string, string | number>): string {
    let result = template
    for (const [key, value] of Object.entries(variables)) {
      result = result.replace(new RegExp(`{${key}}`, "g"), String(value))
    }
    return result
  }

  // Helper: Format Ghana phone number
  private formatGhanaPhone(phone: string): string {
    const clean = phone.replace(/\D/g, "")
    if (clean.startsWith("233")) return clean
    if (clean.startsWith("0")) return `233${clean.slice(1)}`
    return `233${clean}`
  }

  // Generate email HTML
  private generateEmailHTML(title: string, message: string): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>${title}</title>
        </head>
        <body style="font-family: system-ui, -apple-system, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">VitaVege</h1>
          </div>
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px;">
            <h2 style="color: #1f2937; margin-top: 0;">${title}</h2>
            <p style="color: #4b5563; line-height: 1.6;">${message}</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="color: #9ca3af; font-size: 14px; text-align: center;">
              Thank you for choosing VitaVege!<br>
              Healthy eating for happy children.
            </p>
          </div>
        </body>
      </html>
    `
  }
}

// Singleton instance
export const notificationService = new NotificationService()

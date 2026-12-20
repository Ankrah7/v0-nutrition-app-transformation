import { createClient } from "@/lib/supabase/client"
import type { PaymentMethod, PaymentStatus, Order } from "@/types/ecommerce"

// Payment Gateway Configuration
export interface PaymentGatewayConfig {
  provider: "paystack" | "flutterwave" | "momo" | "stripe"
  publicKey: string
  secretKey?: string
  currency: string
  callbackUrl: string
}

export interface PaymentRequest {
  orderId: string
  amount: number
  currency: string
  email: string
  phone?: string
  method: PaymentMethod
  metadata?: Record<string, any>
}

export interface PaymentResponse {
  success: boolean
  transactionId?: string
  reference?: string
  authorizationUrl?: string
  message: string
  data?: any
}

// Mobile Money providers in Ghana
export const MOBILE_MONEY_PROVIDERS = [
  { code: "mtn", name: "MTN Mobile Money", prefix: ["024", "054", "055", "059"] },
  { code: "vodafone", name: "Vodafone Cash", prefix: ["020", "050"] },
  { code: "airteltigo", name: "AirtelTigo Money", prefix: ["027", "057", "026", "056"] }
]

// Detect mobile money provider from phone number
export function detectMomoProvider(phone: string): string | null {
  const cleanPhone = phone.replace(/\D/g, "")
  const prefix = cleanPhone.startsWith("233") ? cleanPhone.slice(3, 6) : cleanPhone.slice(0, 3)
  
  for (const provider of MOBILE_MONEY_PROVIDERS) {
    if (provider.prefix.includes(prefix)) {
      return provider.code
    }
  }
  return null
}

// Format phone number for mobile money
export function formatPhoneForMomo(phone: string): string {
  const cleanPhone = phone.replace(/\D/g, "")
  if (cleanPhone.startsWith("233")) return cleanPhone
  if (cleanPhone.startsWith("0")) return `233${cleanPhone.slice(1)}`
  return `233${cleanPhone}`
}

// Payment Service Class
export class PaymentService {
  private supabase = createClient()

  // Initialize payment
  async initializePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      // Create payment transaction record
      const { data: transaction, error: txError } = await this.supabase
        .from("payment_transactions")
        .insert({
          order_id: request.orderId,
          amount: request.amount,
          currency: request.currency,
          payment_method: request.method,
          status: "pending",
          metadata: request.metadata
        })
        .select()
        .single()

      if (txError) throw txError

      // Route to appropriate payment provider
      let response: PaymentResponse

      switch (request.method) {
        case "mobile_money":
          response = await this.initializeMomoPayment(request, transaction.id)
          break
        case "card":
          response = await this.initializeCardPayment(request, transaction.id)
          break
        case "cash_on_delivery":
          response = await this.initializeCODPayment(request, transaction.id)
          break
        default:
          response = { success: false, message: "Unsupported payment method" }
      }

      // Update transaction with provider response
      if (response.success) {
        await this.supabase
          .from("payment_transactions")
          .update({
            provider_transaction_id: response.transactionId || response.reference,
            status: request.method === "cash_on_delivery" ? "pending" : "processing"
          })
          .eq("id", transaction.id)
      }

      return response
    } catch (error: any) {
      console.error("Payment initialization error:", error)
      return { success: false, message: error.message || "Payment initialization failed" }
    }
  }

  // Initialize Mobile Money payment
  private async initializeMomoPayment(request: PaymentRequest, transactionId: string): Promise<PaymentResponse> {
    const phone = request.phone || ""
    const provider = detectMomoProvider(phone)
    
    if (!provider) {
      return { success: false, message: "Invalid mobile money phone number" }
    }

    const formattedPhone = formatPhoneForMomo(phone)

    // This is where you'd integrate with Paystack, Flutterwave, or direct MTN/Vodafone APIs
    // For now, we'll create a placeholder that shows the integration pattern
    
    // Example Paystack integration pattern:
    /*
    const paystackResponse = await fetch("https://api.paystack.co/charge", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: request.amount * 100, // Convert to pesewas
        email: request.email,
        currency: "GHS",
        mobile_money: {
          phone: formattedPhone,
          provider: provider
        },
        reference: transactionId
      })
    })
    */

    return {
      success: true,
      reference: transactionId,
      message: `Mobile money payment initiated. Please approve the payment on your ${provider.toUpperCase()} phone.`
    }
  }

  // Initialize Card payment
  private async initializeCardPayment(request: PaymentRequest, transactionId: string): Promise<PaymentResponse> {
    // Paystack/Flutterwave card integration pattern
    /*
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: request.amount * 100,
        email: request.email,
        currency: "GHS",
        reference: transactionId,
        callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payments/callback`
      })
    })
    const data = await response.json()
    return {
      success: true,
      reference: transactionId,
      authorizationUrl: data.data.authorization_url,
      message: "Redirecting to payment page..."
    }
    */

    return {
      success: true,
      reference: transactionId,
      authorizationUrl: `/checkout/payment?ref=${transactionId}`,
      message: "Redirecting to card payment..."
    }
  }

  // Initialize Cash on Delivery
  private async initializeCODPayment(request: PaymentRequest, transactionId: string): Promise<PaymentResponse> {
    // Update order payment status to pending (will be collected on delivery)
    await this.supabase
      .from("orders")
      .update({ payment_status: "pending", payment_method: "cash_on_delivery" })
      .eq("id", request.orderId)

    return {
      success: true,
      reference: transactionId,
      message: "Order confirmed. Payment will be collected on delivery."
    }
  }

  // Verify payment status
  async verifyPayment(reference: string): Promise<PaymentResponse> {
    try {
      // Check our local transaction record
      const { data: transaction, error } = await this.supabase
        .from("payment_transactions")
        .select("*, order:orders(*)")
        .eq("provider_transaction_id", reference)
        .single()

      if (error || !transaction) {
        return { success: false, message: "Transaction not found" }
      }

      // For card/momo, verify with payment provider
      /*
      const verifyResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
        }
      })
      const verifyData = await verifyResponse.json()
      
      if (verifyData.data.status === "success") {
        // Update transaction and order
        await this.supabase.from("payment_transactions").update({ status: "completed" }).eq("id", transaction.id)
        await this.supabase.from("orders").update({ payment_status: "completed" }).eq("id", transaction.order_id)
        return { success: true, message: "Payment verified successfully" }
      }
      */

      return {
        success: transaction.status === "completed",
        transactionId: transaction.id,
        message: `Payment status: ${transaction.status}`
      }
    } catch (error: any) {
      return { success: false, message: error.message || "Verification failed" }
    }
  }

  // Process refund
  async processRefund(orderId: string, amount?: number, reason?: string): Promise<PaymentResponse> {
    try {
      // Get original payment
      const { data: transaction } = await this.supabase
        .from("payment_transactions")
        .select("*")
        .eq("order_id", orderId)
        .eq("status", "completed")
        .single()

      if (!transaction) {
        return { success: false, message: "No completed payment found for this order" }
      }

      const refundAmount = amount || transaction.amount

      // Create refund transaction
      const { data: refund, error } = await this.supabase
        .from("payment_transactions")
        .insert({
          order_id: orderId,
          amount: -refundAmount,
          currency: transaction.currency,
          payment_method: transaction.payment_method,
          status: "completed",
          metadata: { type: "refund", originalTransaction: transaction.id, reason }
        })
        .select()
        .single()

      if (error) throw error

      // Update order status
      await this.supabase
        .from("orders")
        .update({ 
          payment_status: refundAmount >= transaction.amount ? "refunded" : "completed",
          status: "refunded"
        })
        .eq("id", orderId)

      return { success: true, transactionId: refund.id, message: "Refund processed successfully" }
    } catch (error: any) {
      return { success: false, message: error.message || "Refund failed" }
    }
  }

  // Mark COD payment as collected
  async markCODCollected(orderId: string, collectedBy: string): Promise<PaymentResponse> {
    try {
      const { data: transaction, error: txError } = await this.supabase
        .from("payment_transactions")
        .update({ 
          status: "completed",
          metadata: { collectedBy, collectedAt: new Date().toISOString() }
        })
        .eq("order_id", orderId)
        .eq("payment_method", "cash_on_delivery")
        .select()
        .single()

      if (txError) throw txError

      await this.supabase
        .from("orders")
        .update({ payment_status: "completed" })
        .eq("id", orderId)

      return { success: true, transactionId: transaction.id, message: "COD payment marked as collected" }
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to mark payment" }
    }
  }
}

// Singleton instance
export const paymentService = new PaymentService()

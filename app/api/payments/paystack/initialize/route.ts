import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { orderId, amount, email, phone, paymentMethod } = await request.json()

    if (!orderId || !amount || !email) {
      return NextResponse.json(
        { error: "Missing required fields: orderId, amount, email" },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Get order details
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single()

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      )
    }

    // Generate unique reference
    const reference = `VV-${order.order_number}-${Date.now()}`

    // Create payment transaction record
    const { data: transaction, error: txError } = await supabase
      .from("payment_transactions")
      .insert({
        order_id: orderId,
        amount,
        currency: "GHS",
        payment_method: paymentMethod || "card",
        payment_provider: "paystack",
        transaction_reference: reference,
        status: "pending",
        mobile_number: phone || null,
      })
      .select()
      .single()

    if (txError) {
      console.error("[v0] Transaction creation error:", txError)
      console.error("[v0] Transaction error details:", {
        message: txError.message,
        code: txError.code,
        details: txError.details
      })
      return NextResponse.json(
        { error: `Failed to create payment transaction: ${txError.message}` },
        { status: 500 }
      )
    }

    // Initialize Paystack transaction
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY
    if (!paystackSecretKey) {
      return NextResponse.json(
        { error: "Payment gateway not configured" },
        { status: 500 }
      )
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://vitavegenutrition.vercel.app"
    
    // Build Paystack request payload
    const paystackPayload: Record<string, any> = {
      amount: Math.round(amount * 100), // Convert to pesewas
      email,
      currency: "GHS",
      reference,
      callback_url: `${baseUrl}/shop/orders?payment=success&ref=${reference}`,
      metadata: {
        order_id: orderId,
        order_number: order.order_number,
        custom_fields: [
          {
            display_name: "Order Number",
            variable_name: "order_number",
            value: order.order_number
          }
        ]
      }
    }

    // Add mobile money details if applicable
    if (paymentMethod === "mobile_money" && phone) {
      const cleanPhone = phone.replace(/\D/g, "")
      const formattedPhone = cleanPhone.startsWith("233") 
        ? cleanPhone 
        : cleanPhone.startsWith("0") 
          ? `233${cleanPhone.slice(1)}` 
          : `233${cleanPhone}`
      
      // Detect provider from phone prefix
      const prefix = formattedPhone.slice(3, 6)
      let provider = "mtn"
      if (["020", "050"].includes(prefix)) provider = "vod"
      else if (["027", "057", "026", "056"].includes(prefix)) provider = "tgo"

      paystackPayload.mobile_money = {
        phone: formattedPhone,
        provider
      }
      paystackPayload.channels = ["mobile_money"]
    } else {
      paystackPayload.channels = ["card", "bank", "ussd", "mobile_money"]
    }

    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(paystackPayload)
    })

    const paystackData = await paystackResponse.json()

    if (!paystackData.status) {
      console.error("Paystack error:", paystackData)
      
      // Update transaction status
      await supabase
        .from("payment_transactions")
        .update({ status: "failed", error_message: paystackData.message })
        .eq("id", transaction.id)

      return NextResponse.json(
        { error: paystackData.message || "Payment initialization failed" },
        { status: 400 }
      )
    }

    // Update transaction with Paystack reference
    await supabase
      .from("payment_transactions")
      .update({ 
        external_reference: paystackData.data.access_code,
        status: "processing"
      })
      .eq("id", transaction.id)

    // Update order with payment reference
    await supabase
      .from("orders")
      .update({ 
        payment_reference: reference,
        payment_provider: "paystack"
      })
      .eq("id", orderId)

    return NextResponse.json({
      success: true,
      authorization_url: paystackData.data.authorization_url,
      access_code: paystackData.data.access_code,
      reference
    })

  } catch (error: any) {
    console.error("Paystack initialization error:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

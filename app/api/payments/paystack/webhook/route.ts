import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import crypto from "crypto"
import { settleOrderPayment } from "@/lib/orders/settle-payment"

// Use service role for webhook to bypass RLS
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get("x-paystack-signature")

    // Verify webhook signature
    const secret = process.env.PAYSTACK_SECRET_KEY
    if (!secret) {
      console.error("Paystack secret key not configured")
      return NextResponse.json({ error: "Configuration error" }, { status: 500 })
    }

    const hash = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex")

    if (hash !== signature) {
      console.error("Invalid Paystack webhook signature")
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    const event = JSON.parse(body)
    console.log("Paystack webhook event:", event.event)

    switch (event.event) {
      case "charge.success":
        await handleChargeSuccess(event.data)
        break
      case "charge.failed":
        await handleChargeFailed(event.data)
        break
      case "transfer.success":
        // Handle transfer success (for refunds)
        break
      case "transfer.failed":
        // Handle transfer failure
        break
      default:
        console.log("Unhandled Paystack event:", event.event)
    }

    return NextResponse.json({ received: true })

  } catch (error: any) {
    console.error("Paystack webhook error:", error)
    return NextResponse.json(
      { error: error.message || "Webhook processing failed" },
      { status: 500 }
    )
  }
}

async function handleChargeSuccess(data: any) {
  const reference = data.reference
  const amount = data.amount / 100 // Convert from pesewas to GHS

  // Find and update transaction
  const { data: transaction, error: txError } = await supabase
    .from("payment_transactions")
    .select("*, order:orders(*)")
    .eq("transaction_reference", reference)
    .single()

  if (txError || !transaction) {
    console.error("Transaction not found:", reference)
    return
  }

  // Update transaction status
  await supabase
    .from("payment_transactions")
    .update({
      status: "completed",
      external_reference: data.id?.toString(),
      provider_response: data,
      card_brand: data.authorization?.brand,
      card_last_four: data.authorization?.last4,
      mobile_network: data.authorization?.bank,
    })
    .eq("id", transaction.id)

  const orderStatus = await settleOrderPayment(supabase, transaction.order_id)

  // Add order status history
  await supabase
    .from("order_status_history")
    .insert({
      order_id: transaction.order_id,
      status: orderStatus,
      notes: orderStatus === "cancelled"
        ? `Payment of GHS ${amount} received after cancellation. Manual refund review required.`
        : `Payment of GHS ${amount} received via ${data.channel}`
    })

  // Create notification for user
  if (transaction.order?.user_id) {
    await supabase
      .from("order_notifications")
      .insert({
        order_id: transaction.order_id,
        user_id: transaction.order.user_id,
        type: "payment_received",
        title: "Payment Confirmed!",
        message: `Payment of GHS ${amount.toFixed(2)} received for order #${transaction.order.order_number}`,
        channel: "push",
        status: "pending"
      })
  }

  console.log(`Payment completed for order: ${transaction.order_id}`)
}

async function handleChargeFailed(data: any) {
  const reference = data.reference

  // Find and update transaction
  const { data: transaction } = await supabase
    .from("payment_transactions")
    .select("*")
    .eq("transaction_reference", reference)
    .single()

  if (!transaction) {
    console.error("Transaction not found for failed charge:", reference)
    return
  }

  // Update transaction status
  await supabase
    .from("payment_transactions")
    .update({
      status: "failed",
      error_message: data.gateway_response || "Payment failed",
      provider_response: data
    })
    .eq("id", transaction.id)

  // Update order payment status. An order can have several payment attempts, so a
  // late failure for one attempt must not downgrade an order that is already paid
  // (that would make a paid order customer-cancellable as "unpaid").
  await supabase
    .from("orders")
    .update({ payment_status: "failed" })
    .eq("id", transaction.order_id)
    .or("payment_status.is.null,payment_status.not.in.(paid,completed,refunded)")

  console.log(`Payment failed for order: ${transaction.order_id}`)
}

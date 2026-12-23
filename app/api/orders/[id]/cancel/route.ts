import { NextRequest, NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { authenticatedRequest } from "@/lib/supabase/request"

// Orders can only be cancelled by the customer while still in an early stage
const CANCELLABLE_STATUSES = ["pending", "confirmed"]

// POST: Cancel an order owned by the authenticated user
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params

    const { user } = await authenticatedRequest(_request)
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    const admin = createAdminClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    // Fetch the order and verify ownership
    const { data: order, error: fetchError } = await admin
      .from("orders")
      .select("id, user_id, status, payment_status")
      .eq("id", id)
      .single()

    if (fetchError || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    if (order.user_id !== user.id) {
      return NextResponse.json({ error: "You do not have permission to cancel this order" }, { status: 403 })
    }

    if (!CANCELLABLE_STATUSES.includes(order.status) || ["paid", "completed"].includes(order.payment_status)) {
      return NextResponse.json(
        { error: "Only unpaid pending or confirmed orders can be cancelled. Contact support for paid orders." },
        { status: 400 },
      )
    }

    const cancelQuery = admin
      .from("orders")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        cancellation_reason: "Cancelled by customer",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .in("status", CANCELLABLE_STATUSES)
    // payment_status is nullable; `eq(col, null)` never matches NULL in PostgREST, so use `is`.
    const { data: updated, error: updateError } = await (order.payment_status === null
      ? cancelQuery.is("payment_status", null)
      : cancelQuery.eq("payment_status", order.payment_status))
      .select()
      .maybeSingle()

    if (updateError) {
      console.error("[v0] Error cancelling order:", updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    if (!updated) {
      return NextResponse.json({ error: "The order changed. Refresh and try again." }, { status: 409 })
    }
    return NextResponse.json({ success: true, order: updated })
  } catch (error) {
    console.error("[v0] Order cancellation error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}

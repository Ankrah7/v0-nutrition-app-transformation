import type { SupabaseClient } from "@supabase/supabase-js"

/** Late payment callbacks must not reopen a cancelled order or regress preparation/delivery. */
export async function settleOrderPayment(admin: SupabaseClient, orderId: string): Promise<string> {
  const { data, error } = await admin.from("orders").update({
    payment_status: "completed", status: "confirmed", confirmed_at: new Date().toISOString(),
  }).eq("id", orderId).in("status", ["pending", "confirmed"]).select("status").maybeSingle()
  if (error) throw error
  if (data) return data.status
  // If cancellation won the race, record the money received while keeping cancellation.
  const { data: retained, error: retainedError } = await admin.from("orders")
    .update({ payment_status: "completed" }).eq("id", orderId).select("status").single()
  if (retainedError) throw retainedError
  return retained.status
}

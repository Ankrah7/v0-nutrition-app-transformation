import type { SupabaseClient } from "@supabase/supabase-js"

interface PushJob {
  id: string; user_id: string; order_id: string; token: string; title: string; body: string
  status: string; ticket_id: string | null; attempts: number; created_at: string
}
interface ExpoResult { status: string; id?: string; message?: string; details?: { error?: string } }

async function expoRequest(path: string, body: unknown) {
  const response = await fetch(`https://exp.host/--/api/v2/push/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.EXPO_ACCESS_TOKEN ? { Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}` } : {}),
    },
    body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`Expo request failed (${response.status})`)
  const result = await response.json()
  if (result.errors?.length || !result.data) throw new Error("Expo returned no delivery result")
  return result.data
}

export async function dispatchMobilePush(admin: SupabaseClient) {
  const { data, error } = await admin.rpc("claim_mobile_push_batch")
  if (error) throw error
  const jobs = (data ?? []) as PushJob[]
  // Small batches, at most five requests at a time; each job has a database lease.
  for (let offset = 0; offset < jobs.length; offset += 5) {
    await Promise.all(jobs.slice(offset, offset + 5).map(async (job) => {
      const update = async (values: Record<string, unknown>) => {
        const { error } = await admin.from("mobile_push_outbox").update({ ...values, lease_until: null }).eq("id", job.id)
        if (error) throw error
      }
      try {
        const { data: device, error: deviceError } = await admin.from("mobile_push_devices")
          .select("user_id").eq("token", job.token).maybeSingle()
        if (deviceError) throw deviceError
        if (!device || device.user_id !== job.user_id) {
          await update({ status: "failed", last_error: "Device no longer belongs to this account" })
          return
        }
        let result: ExpoResult | undefined
        if (job.ticket_id) {
          const receipts = await expoRequest("getReceipts", { ids: [job.ticket_id] })
          result = receipts[job.ticket_id]
          if (!result) throw new Error("Receipt not yet available")
        } else {
          result = await expoRequest("send", {
            to: job.token, title: job.title, body: job.body, sound: "default", channelId: "default",
            data: { orderId: job.order_id, userId: job.user_id }, ttl: 3600,
          })
        }
        if (result?.status === "ok") {
          if (!job.ticket_id && !result.id) throw new Error("Expo returned no ticket ID")
          await update(job.ticket_id
            ? { status: "sent", last_error: null }
            : { status: "receipt", ticket_id: result.id, attempts: 0, last_error: null,
                available_at: new Date(Date.now() + 15 * 60_000).toISOString() })
        } else if (result?.details?.error === "DeviceNotRegistered") {
          const { error } = await admin.from("mobile_push_devices").delete().eq("token", job.token).eq("user_id", job.user_id)
          if (error) throw error
        } else {
          throw new Error(result?.details?.error || "Expo rejected notification")
        }
      } catch (error) {
        await update({
          status: job.attempts >= 8 ? "failed" : job.ticket_id ? "receipt" : "pending",
          last_error: error instanceof Error ? error.message : "Push delivery failed",
          available_at: new Date(Date.now() + Math.min(3600, 30 * 2 ** job.attempts) * 1000).toISOString(),
        })
      }
    }))
  }
  return { processed: jobs.length }
}

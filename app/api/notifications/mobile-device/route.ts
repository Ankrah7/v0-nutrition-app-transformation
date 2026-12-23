import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { authenticatedRequest } from "@/lib/supabase/request"

async function deviceRequest(request: Request, remove: boolean) {
  const { user } = await authenticatedRequest(request)
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  const body = await request.json().catch(() => null)
  const token = body?.token
  if (typeof token !== "string" || !/^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$/.test(token) || token.length > 256) {
    return NextResponse.json({ error: "Invalid push token" }, { status: 400 })
  }
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  // Remove queued messages when a device changes accounts; never send old-account data.
  if (!remove) {
    const { error } = await admin.from("mobile_push_outbox").delete().eq("token", token).neq("user_id", user.id)
    if (error) return NextResponse.json({ error: "Could not register device" }, { status: 500 })
  }
  const { error } = remove
    ? await admin.from("mobile_push_devices").delete().eq("token", token).eq("user_id", user.id)
    : await admin.from("mobile_push_devices").upsert({ token, user_id: user.id, updated_at: new Date().toISOString() }, { onConflict: "token" })
  if (error) return NextResponse.json({ error: "Could not update device" }, { status: 500 })
  return NextResponse.json({ success: true })
}
export async function POST(request: Request) { return deviceRequest(request, false) }
export async function DELETE(request: Request) { return deviceRequest(request, true) }

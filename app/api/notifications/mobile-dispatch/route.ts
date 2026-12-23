import { timingSafeEqual } from "node:crypto"
import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { dispatchMobilePush } from "@/lib/notifications/mobile-push"

export const maxDuration = 60
export const dynamic = "force-dynamic"

// Called by a scheduler every minute, and optionally by a database webhook.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const actual = Buffer.from(request.headers.get("authorization") ?? "")
  const expected = Buffer.from(`Bearer ${secret}`)
  if (!secret || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    return NextResponse.json(await dispatchMobilePush(admin))
  } catch (error) {
    console.error("Mobile push dispatch failed", error)
    return NextResponse.json({ error: "Push dispatch failed" }, { status: 500 })
  }
}
export const POST = GET

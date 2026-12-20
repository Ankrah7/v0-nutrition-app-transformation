import { NextRequest, NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { createClient as createServerSupabase } from "@/lib/supabase/server"

const VALID_ROLES = [
  "super_admin",
  "store_manager",
  "inventory_manager",
  "order_manager",
  "delivery_manager",
  "customer_support",
]

// POST: Assign an ecommerce role to a user identified by email.
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabase()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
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

    // Authorize: caller must be a site admin or an active super_admin.
    const { data: profile } = await admin
      .from("user_profiles")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle()

    let isAuthorized = Boolean(profile?.is_admin)
    if (!isAuthorized) {
      const { data: callerRole } = await admin
        .from("ecommerce_roles")
        .select("id")
        .eq("user_id", user.id)
        .eq("role", "super_admin")
        .eq("is_active", true)
        .maybeSingle()
      isAuthorized = Boolean(callerRole)
    }

    if (!isAuthorized) {
      return NextResponse.json({ error: "Not authorized to assign roles" }, { status: 403 })
    }

    const body = await request.json()
    const email = String(body.user_email || "").trim().toLowerCase()
    const role = String(body.role || "").trim()
    const storeId = body.store_id ? String(body.store_id) : null

    if (!email || !role) {
      return NextResponse.json({ error: "Email and role are required" }, { status: 400 })
    }
    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 })
    }

    // Resolve the user by email via the admin API (auth.users is not
    // queryable over PostgREST). Page through until we find a match.
    let targetUserId: string | null = null
    let page = 1
    const perPage = 1000
    while (!targetUserId) {
      const { data: list, error: listError } = await admin.auth.admin.listUsers({ page, perPage })
      if (listError) {
        return NextResponse.json({ error: listError.message }, { status: 500 })
      }
      const match = list.users.find((u) => u.email?.toLowerCase() === email)
      if (match) {
        targetUserId = match.id
        break
      }
      if (list.users.length < perPage) break
      page += 1
    }

    if (!targetUserId) {
      return NextResponse.json({ error: "User not found with that email" }, { status: 404 })
    }

    // Prevent duplicate active role for the same user + store scope.
    let dupQuery = admin
      .from("ecommerce_roles")
      .select("id")
      .eq("user_id", targetUserId)
      .eq("role", role)
    dupQuery = storeId ? dupQuery.eq("store_id", storeId) : dupQuery.is("store_id", null)
    const { data: existing } = await dupQuery.maybeSingle()

    if (existing) {
      return NextResponse.json(
        { error: "This user already has that role for the selected scope" },
        { status: 409 },
      )
    }

    const { error: insertError } = await admin.from("ecommerce_roles").insert({
      user_id: targetUserId,
      store_id: storeId,
      role,
      is_active: true,
    })

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, user_email: email })
  } catch (error) {
    console.error("[v0] Assign role error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}

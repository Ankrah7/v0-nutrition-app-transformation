import { NextRequest, NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { createClient as createServerSupabase } from "@/lib/supabase/server"

// DELETE: Permanently delete the currently authenticated user's account
export async function DELETE(_request: NextRequest) {
  try {
    // Verify the requesting user from their session cookies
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

    // Tables whose FK to auth.users is ON DELETE NO ACTION would block the
    // delete, so we must clear those references first. Order history is
    // preserved for business records but anonymized (user_id set to NULL).
    const anonymizeResults = await Promise.all([
      admin.from("orders").update({ user_id: null }).eq("user_id", user.id),
      admin.from("orders").update({ delivery_agent_id: null }).eq("delivery_agent_id", user.id),
      admin.from("order_notifications").update({ user_id: null }).eq("user_id", user.id),
      admin.from("order_status_history").update({ changed_by: null }).eq("changed_by", user.id),
      admin.from("delivery_tracking").update({ delivery_agent_id: null }).eq("delivery_agent_id", user.id),
      admin.from("inventory_transactions").update({ performed_by: null }).eq("performed_by", user.id),
    ])

    const anonymizeError = anonymizeResults.find((r) => r.error)?.error
    if (anonymizeError) {
      console.error("[v0] Error anonymizing user references:", anonymizeError)
      return NextResponse.json(
        { error: `Failed to remove account references: ${anonymizeError.message}` },
        { status: 500 },
      )
    }

    // Best-effort cleanup of remaining user-owned data. The CASCADE-linked
    // tables would be removed automatically, but we clear them explicitly too.
    await admin.from("user_preferences").delete().eq("user_id", user.id)
    await admin.from("saved_meal_plans").delete().eq("user_id", user.id)
    await admin.from("saved_grocery_lists").delete().eq("user_id", user.id)
    await admin.from("recipe_favorites").delete().eq("user_id", user.id)
    await admin.from("nutrition_goals").delete().eq("user_id", user.id)
    await admin.from("daily_dozen_logs").delete().eq("user_id", user.id)
    await admin.from("fiber_logs").delete().eq("user_id", user.id)
    await admin.from("hydration_logs").delete().eq("user_id", user.id)

    // Remove the auth user. customers.user_id and user_profiles.id are
    // handled by their own ON DELETE rules (SET NULL / CASCADE).
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)

    if (deleteError) {
      console.error("[v0] Error deleting user:", deleteError)
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    // Clear the current session
    await supabase.auth.signOut()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Account deletion error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}

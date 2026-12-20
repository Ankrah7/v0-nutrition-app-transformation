import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user's ordering method preference
    const { data: prefs, error } = await supabase
      .from("user_preferences")
      .select("preferred_ordering_method")
      .eq("user_id", user.id)
      .single()

    if (error && error.code !== "PGRST116") {
      console.error("[v0] Error fetching ordering method preference:", error)
      return NextResponse.json({ error: "Failed to fetch preference" }, { status: 500 })
    }

    return NextResponse.json({ preferred_ordering_method: prefs?.preferred_ordering_method || "cart" })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ordering_method } = body

    if (!ordering_method) {
      return NextResponse.json({ error: "Ordering method is required" }, { status: 400 })
    }

    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Update user preference
    const { data, error } = await supabase
      .from("user_preferences")
      .update({ preferred_ordering_method: ordering_method })
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) {
      console.error("[v0] Error updating ordering method preference:", error)
      return NextResponse.json({ error: "Failed to update preference" }, { status: 500 })
    }

    return NextResponse.json({ success: true, preference: data })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

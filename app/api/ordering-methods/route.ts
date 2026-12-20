import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const enabledOnly = searchParams.get("enabledOnly") === "true"

    let query = supabase
      .from("ordering_methods")
      .select("*")
      .order("display_order", { ascending: true })

    if (enabledOnly) {
      query = query.eq("is_enabled", true)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error fetching ordering methods:", error)
      return NextResponse.json({ error: "Failed to fetch ordering methods" }, { status: 500 })
    }

    return NextResponse.json({ methods: data || [] })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, display_name, description, icon_name, method_type, is_enabled, display_order, config } = body

    if (!name || !display_name || !method_type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createClient()
    
    // Check admin authorization
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { data: method, error } = await supabase
      .from("ordering_methods")
      .insert({
        name,
        display_name,
        description,
        icon_name,
        method_type,
        is_enabled: is_enabled !== false,
        display_order: display_order || 0,
        config: config || {}
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error creating ordering method:", error)
      return NextResponse.json({ error: "Failed to create ordering method" }, { status: 500 })
    }

    return NextResponse.json({ method })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, display_name, description, icon_name, method_type, is_enabled, display_order, config } = body

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    const supabase = await createClient()
    
    // Check admin authorization
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { data: method, error } = await supabase
      .from("ordering_methods")
      .update({
        display_name,
        description,
        icon_name,
        method_type,
        is_enabled,
        display_order,
        config,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("[v0] Error updating ordering method:", error)
      return NextResponse.json({ error: "Failed to update ordering method" }, { status: 500 })
    }

    return NextResponse.json({ method })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    const supabase = await createClient()
    
    // Check admin authorization
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { error } = await supabase
      .from("ordering_methods")
      .delete()
      .eq("id", id)

    if (error) {
      console.error("[v0] Error deleting ordering method:", error)
      return NextResponse.json({ error: "Failed to delete ordering method" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

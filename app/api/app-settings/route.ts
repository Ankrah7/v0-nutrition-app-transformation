import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("app_settings")
      .select("*")
      .single()

    if (error) {
      // If no settings exist, return defaults
      if (error.code === "PGRST116") {
        return NextResponse.json({
          grocery_store_enabled: false,
          nutrition_scanner_enabled: false,
        })
      }
      throw error
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching app settings:", error)
    return NextResponse.json(
      { error: "Failed to fetch app settings" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    // Check if settings exist
    const { data: existing } = await supabase
      .from("app_settings")
      .select("id")
      .single()

    let result
    if (existing) {
      // Update existing
      result = await supabase
        .from("app_settings")
        .update({
          grocery_store_enabled: body.grocery_store_enabled,
          nutrition_scanner_enabled: body.nutrition_scanner_enabled,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select()
        .single()
    } else {
      // Insert new
      result = await supabase
        .from("app_settings")
        .insert({
          grocery_store_enabled: body.grocery_store_enabled,
          nutrition_scanner_enabled: body.nutrition_scanner_enabled,
        })
        .select()
        .single()
    }

    if (result.error) throw result.error

    return NextResponse.json(result.data)
  } catch (error) {
    console.error("Error updating app settings:", error)
    return NextResponse.json(
      { error: "Failed to update app settings" },
      { status: 500 }
    )
  }
}

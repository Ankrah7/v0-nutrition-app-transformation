import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const healthGoals = searchParams.get("healthGoals")?.split(",").filter(Boolean) || []
    const bodyOrgans = searchParams.get("bodyOrgans")?.split(",").filter(Boolean) || []
    const featured = searchParams.get("featured") === "true"
    const category = searchParams.get("category")

    let query = supabase
      .from("factsheet_recommendations")
      .select("*")
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })

    if (featured) {
      query = query.eq("is_featured", true)
    }

    if (category && category !== "all") {
      query = query.eq("category", category)
    }

    const { data: factsheets, error } = await query

    if (error) {
      console.error("[v0] Error fetching factsheet recommendations:", error)
      return NextResponse.json({ error: "Failed to fetch factsheets" }, { status: 500 })
    }

    // Filter by health goals and body organs if provided
    let filteredFactsheets = factsheets || []
    
    if (healthGoals.length > 0) {
      filteredFactsheets = filteredFactsheets.filter(fs => 
        fs.health_goals?.some((goal: string) => healthGoals.includes(goal))
      )
    }

    if (bodyOrgans.length > 0) {
      filteredFactsheets = filteredFactsheets.filter(fs => 
        fs.body_organs?.some((organ: string) => bodyOrgans.includes(organ))
      )
    }

    return NextResponse.json({ factsheets: filteredFactsheets })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const { data, error } = await supabase
      .from("factsheet_recommendations")
      .insert([{
        title: body.title,
        description: body.description,
        thumbnail_url: body.thumbnail_url,
        file_url: body.file_url,
        external_link: body.external_link,
        file_type: body.file_type || "pdf",
        health_goals: body.health_goals || [],
        body_organs: body.body_organs || [],
        category: body.category || "General",
        is_featured: body.is_featured || false,
        is_published: body.is_published !== false,
      }])
      .select()
      .single()

    if (error) {
      console.error("[v0] Error creating factsheet:", error)
      return NextResponse.json({ error: "Failed to create factsheet" }, { status: 500 })
    }

    return NextResponse.json({ factsheet: data })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    
    if (!body.id) {
      return NextResponse.json({ error: "Factsheet ID is required" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("factsheet_recommendations")
      .update({
        title: body.title,
        description: body.description,
        thumbnail_url: body.thumbnail_url,
        file_url: body.file_url,
        external_link: body.external_link,
        file_type: body.file_type,
        health_goals: body.health_goals || [],
        body_organs: body.body_organs || [],
        category: body.category,
        is_featured: body.is_featured,
        is_published: body.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.id)
      .select()
      .single()

    if (error) {
      console.error("[v0] Error updating factsheet:", error)
      return NextResponse.json({ error: "Failed to update factsheet" }, { status: 500 })
    }

    return NextResponse.json({ factsheet: data })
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
      return NextResponse.json({ error: "Factsheet ID is required" }, { status: 400 })
    }

    const { error } = await supabase
      .from("factsheet_recommendations")
      .delete()
      .eq("id", id)

    if (error) {
      console.error("[v0] Error deleting factsheet:", error)
      return NextResponse.json({ error: "Failed to delete factsheet" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

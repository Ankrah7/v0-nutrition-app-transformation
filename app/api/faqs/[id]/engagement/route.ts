import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

// POST: Track view or helpful vote
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!url || !key) {
      return NextResponse.json({ error: "Supabase client error" }, { status: 500 })
    }

    const supabase = createClient(url, key)
    const id = params.id
    const { action } = await request.json()

    if (!action || !["view", "helpful", "unhelpful"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }

    const { data: faq } = await supabase
      .from("faqs")
      .select("*")
      .eq("id", id)
      .single()

    if (!faq) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 })
    }

    let updates = {}
    if (action === "view") {
      updates = { view_count: (faq.view_count || 0) + 1 }
    } else if (action === "helpful") {
      updates = { helpful_count: (faq.helpful_count || 0) + 1 }
    } else {
      updates = { unhelpful_count: (faq.unhelpful_count || 0) + 1 }
    }

    const { error } = await supabase
      .from("faqs")
      .update(updates)
      .eq("id", id)

    if (error) {
      console.error("[v0] Error updating FAQ engagement:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] FAQ engagement error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}

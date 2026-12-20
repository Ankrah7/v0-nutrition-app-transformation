import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase"

export async function GET() {
  const supabase = createClient()

  const { data, error } = await supabase.from("menu_items").select("*").order("id", { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

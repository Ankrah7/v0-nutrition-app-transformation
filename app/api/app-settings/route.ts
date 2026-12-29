import { APP_FEATURES, DEFAULT_APP_FEATURE_SETTINGS, type AppFeatureKey } from "@/lib/app-features"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  const supabase = await createClient()
  const { data, error } = await (supabase as any)
    .from("app_settings")
    .select("key,value,updated_at")
    .in("key", APP_FEATURES.map((feature) => feature.settingKey))

  if (error) {
    console.error("Error fetching app feature settings:", error)
    return NextResponse.json({ error: "Failed to fetch app settings" }, { status: 500 })
  }

  const settings: Record<string, boolean | string> = { ...DEFAULT_APP_FEATURE_SETTINGS }
  for (const row of data ?? []) {
    const feature = APP_FEATURES.find((candidate) => candidate.settingKey === row.key)
    if (feature && typeof row.value?.enabled === "boolean") {
      settings[feature.key] = row.value.enabled
    }
  }

  const latestUpdate = (data ?? [])
    .map((row: { updated_at?: string | null }) => row.updated_at)
    .filter((value: string | null | undefined): value is string => Boolean(value))
    .sort()
    .at(-1)

  return NextResponse.json({ ...settings, updated_at: latestUpdate ?? null })
}

export async function PUT(request: Request) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle()

  if (profileError || profile?.is_admin !== true) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 })
  }

  const submitted = body as Record<string, unknown>
  const settings: Record<AppFeatureKey, boolean> = { ...DEFAULT_APP_FEATURE_SETTINGS }
  for (const feature of APP_FEATURES) {
    if (typeof submitted[feature.key] !== "boolean") {
      return NextResponse.json({ error: `Invalid value for ${feature.key}` }, { status: 400 })
    }
    settings[feature.key] = submitted[feature.key] as boolean
  }

  const rows = APP_FEATURES.map((feature) => ({
    key: feature.settingKey,
    value: { enabled: settings[feature.key] },
    description: `Enable/disable the ${feature.label} feature`,
    updated_at: new Date().toISOString(),
  }))

  const { data: savedRows, error: saveError } = await (supabase as any)
    .from("app_settings")
    .upsert(rows, { onConflict: "key" })
    .select("key")

  if (saveError) {
    console.error("Error saving app feature settings:", saveError)
    return NextResponse.json({ error: "Failed to update app settings" }, { status: 500 })
  }

  const savedKeys = new Set((savedRows ?? []).map((row: { key: string }) => row.key))
  if (rows.some((row) => !savedKeys.has(row.key))) {
    console.error("App feature settings save did not persist every feature key")
    return NextResponse.json({ error: "Failed to update app settings" }, { status: 500 })
  }

  return NextResponse.json({ ...settings, updated_at: new Date().toISOString() })
}

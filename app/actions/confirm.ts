"use server"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { hasCompletedOnboarding } from "@/lib/onboarding"

export async function exchangeAuthCode(code: string) {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
    },
  )

  // Exchange the code for a session - this happens on the server where cookies are properly managed
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    console.error("[v0] Exchange code error:", error.message)
    return { success: false, error: error.message }
  }

  if (!data.user) {
    return { success: false, error: "No user found after code exchange" }
  }

  console.log("[v0] Session exchanged successfully for user:", data.user.id)

  const destination = (await hasCompletedOnboarding(supabase, data.user.id)) ? "/meal-planner" : "/onboarding"
  redirect(destination)
}

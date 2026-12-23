import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"
import { hasCompletedOnboarding } from "@/lib/onboarding"

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)

  const code = requestUrl.searchParams.get("code")
  const token_hash = requestUrl.searchParams.get("token_hash")
  const type = requestUrl.searchParams.get("type")
  const next = requestUrl.searchParams.get("next") ?? "/"
  const error = requestUrl.searchParams.get("error")
  const error_description = requestUrl.searchParams.get("error_description")

  // Handle OAuth errors
  if (error) {
    console.error("[v0] OAuth error:", error, error_description)
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(error_description || error)}`, requestUrl.origin),
    )
  }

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
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // Server component cookie setting can fail in some scenarios
          }
        },
      },
    },
  )

  if (code) {
    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error("[v0] Code exchange error:", exchangeError)
      return NextResponse.redirect(
        new URL(`/auth/login?error=${encodeURIComponent(exchangeError.message)}`, requestUrl.origin),
      )
    }

    // Create user profile for OAuth users if it doesn't exist
    if (data?.user) {
      const { data: existingProfile } = await supabase
        .from("user_profiles")
        .select("id")
        .eq("id", data.user.id)
        .single()

      if (!existingProfile) {
        // Extract username from email or use part of user ID
        const username = data.user.email?.split("@")[0] || `user_${data.user.id.substring(0, 8)}`

        await supabase.from("user_profiles").insert({
          id: data.user.id,
          username: username,
          created_at: new Date().toISOString(),
        })
      }
    }

    if (data?.user) {
      const destination = (await hasCompletedOnboarding(supabase, data.user.id)) ? next : "/onboarding"
      return NextResponse.redirect(new URL(destination, requestUrl.origin))
    }

    return NextResponse.redirect(new URL(next, requestUrl.origin))
  }

  if (token_hash && type) {
    const { data: verified, error: verifyError } = await supabase.auth.verifyOtp({
      type: type as any,
      token_hash,
    })

    if (!verifyError) {
      const destination =
        verified.user && !(await hasCompletedOnboarding(supabase, verified.user.id)) ? "/onboarding" : next
      return NextResponse.redirect(new URL(destination, requestUrl.origin))
    }

    console.error("[v0] OTP verification error:", verifyError)
    return NextResponse.redirect(new URL("/auth/confirm?error=verification_failed", requestUrl.origin))
  }

  // No valid parameters, redirect to login
  return NextResponse.redirect(new URL("/auth/login", requestUrl.origin))
}

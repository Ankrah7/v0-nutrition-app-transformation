import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

function allowedApiOrigin(origin: string | null): string | null {
  if (!origin) return null
  if (/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i.test(origin)) {
    return origin
  }
  return null
}

function applyApiCors(response: NextResponse, origin: string) {
  response.headers.set("Access-Control-Allow-Origin", origin)
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization")
  response.headers.set("Vary", "Origin")
}

export async function updateSession(request: NextRequest) {
  const isApiRoute = request.nextUrl.pathname.startsWith("/api/")
  const corsOrigin = isApiRoute ? allowedApiOrigin(request.headers.get("origin")) : null

  if (isApiRoute && request.method === "OPTIONS" && corsOrigin) {
    const preflight = new NextResponse(null, { status: 204 })
    applyApiCors(preflight, corsOrigin)
    return preflight
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const protectedRoutes = ["/account", "/protected", "/onboarding"]
  const authRoutes = ["/auth/confirm", "/auth/signup-success", "/auth/login", "/auth/signup"]
  const isProtectedRoute = protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route))
  const isAuthRoute = authRoutes.some((route) => request.nextUrl.pathname.startsWith(route))

  if (isProtectedRoute && !user && !isAuthRoute) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  if (corsOrigin) {
    applyApiCors(supabaseResponse, corsOrigin)
  }

  return supabaseResponse
}

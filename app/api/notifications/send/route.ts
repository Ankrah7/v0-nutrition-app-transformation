import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface NotificationPayload {
  userId: string
  title: string
  body: string
  tag?: string
  data?: Record<string, string>
}

function extractFcmToken(pushSubscription: unknown): string | null {
  if (!pushSubscription) return null
  if (typeof pushSubscription === "string") {
    try {
      const parsed = JSON.parse(pushSubscription)
      return parsed.fcm_token || null
    } catch {
      return pushSubscription // Maybe it's just the token
    }
  }
  if (typeof pushSubscription === "object" && pushSubscription !== null) {
    return (pushSubscription as { fcm_token?: string }).fcm_token || null
  }
  return null
}

export async function POST(request: Request) {
  try {
    const payload: NotificationPayload = await request.json()
    const { userId, title, body, tag, data } = payload

    console.log("[FCM API] Sending notification to user:", userId)

    const supabase = await createClient()
    const { data: preferences, error } = await supabase
      .from("user_preferences")
      .select("push_subscription, notifications_enabled")
      .eq("user_id", userId)
      .single()

    if (error) {
      console.error("[FCM API] Database error:", error)
      return NextResponse.json({ success: false, error: "Database error" }, { status: 500 })
    }

    const fcmToken = extractFcmToken(preferences?.push_subscription)

    if (!fcmToken || !preferences?.notifications_enabled) {
      console.log("[FCM API] User not subscribed:", {
        hasToken: !!fcmToken,
        enabled: preferences?.notifications_enabled,
      })
      return NextResponse.json({ success: false, error: "User not subscribed to notifications" }, { status: 400 })
    }

    // Get access token for Firebase
    const accessToken = await getAccessToken()
    if (!accessToken) {
      console.error("[FCM API] No access token available")
      return NextResponse.json({ success: false, error: "Firebase not configured" }, { status: 500 })
    }

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "vitavege-nutrition"

    // Send notification via Firebase Cloud Messaging
    const fcmResponse = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        message: {
          token: fcmToken,
          notification: {
            title,
            body,
          },
          webpush: {
            notification: {
              icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
              badge: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
              tag: tag || "vitavege-notification",
              vibrate: [200, 100, 200],
            },
            fcm_options: {
              link: data?.path || "/dashboard",
            },
          },
          data: data || {},
        },
      }),
    })

    if (!fcmResponse.ok) {
      const errorData = await fcmResponse.json()
      console.error("[FCM API] FCM send error:", errorData)
      return NextResponse.json(
        { success: false, error: errorData.error?.message || "Failed to send notification" },
        { status: 500 },
      )
    }

    console.log("[FCM API] Notification sent successfully")
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[FCM API] Unexpected error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// Get OAuth2 access token for Firebase Admin
async function getAccessToken(): Promise<string> {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  if (!serviceAccount) {
    console.warn("[FCM API] No FIREBASE_SERVICE_ACCOUNT_KEY configured")
    return ""
  }

  try {
    const { GoogleAuth } = await import("google-auth-library")
    const credentials = JSON.parse(serviceAccount)

    const auth = new GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/firebase.messaging"],
    })

    const client = await auth.getClient()
    const token = await client.getAccessToken()

    console.log("[FCM API] Got access token")
    return token.token || ""
  } catch (error) {
    console.error("[FCM API] Error getting access token:", error)
    return ""
  }
}

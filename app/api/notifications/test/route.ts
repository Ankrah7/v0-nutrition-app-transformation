import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json({ success: false, error: "userId required" }, { status: 400 })
    }

    // Get user preferences
    const supabase = await createClient()
    const { data: preferences, error: dbError } = await supabase
      .from("user_preferences")
      .select("push_subscription, notifications_enabled")
      .eq("user_id", userId)
      .single()

    if (dbError) {
      return NextResponse.json(
        {
          success: false,
          error: "Database error: " + dbError.message,
          step: "database_fetch",
        },
        { status: 500 },
      )
    }

    // Check push_subscription
    let fcmToken: string | null = null
    if (preferences?.push_subscription) {
      if (typeof preferences.push_subscription === "object") {
        fcmToken = (preferences.push_subscription as { fcm_token?: string }).fcm_token || null
      } else if (typeof preferences.push_subscription === "string") {
        try {
          const parsed = JSON.parse(preferences.push_subscription)
          fcmToken = parsed.fcm_token
        } catch {
          fcmToken = preferences.push_subscription
        }
      }
    }

    if (!fcmToken) {
      return NextResponse.json({
        success: false,
        error:
          "No FCM token found. Please enable notifications first by clicking 'Enable Notifications' and allowing browser permissions.",
        step: "fcm_token_check",
        debug: {
          hasPushSubscription: !!preferences?.push_subscription,
          pushSubscriptionType: typeof preferences?.push_subscription,
          pushSubscriptionValue: preferences?.push_subscription,
        },
      })
    }

    if (!preferences?.notifications_enabled) {
      return NextResponse.json({
        success: false,
        error: "Notifications are disabled. Please enable the 'Enable Push Notifications' toggle and save preferences.",
        step: "notifications_disabled",
      })
    }

    // Check Firebase config
    if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      return NextResponse.json({
        success: false,
        error: "Firebase service account key not configured on server.",
        step: "firebase_config",
      })
    }

    if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
      return NextResponse.json({
        success: false,
        error: "Firebase project ID not configured.",
        step: "firebase_project_id",
      })
    }

    // Try to get access token
    let accessToken = ""
    try {
      const { GoogleAuth } = await import("google-auth-library")
      const credentials = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)

      const auth = new GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/firebase.messaging"],
      })

      const client = await auth.getClient()
      const token = await client.getAccessToken()
      accessToken = token.token || ""
    } catch (e) {
      return NextResponse.json({
        success: false,
        error: "Failed to authenticate with Firebase: " + (e instanceof Error ? e.message : String(e)),
        step: "firebase_auth",
      })
    }

    if (!accessToken) {
      return NextResponse.json({
        success: false,
        error: "Could not obtain Firebase access token.",
        step: "access_token",
      })
    }

    // Send test notification
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID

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
            title: "VitaVege Test",
            body: "Firebase notifications are working correctly!",
          },
          webpush: {
            notification: {
              icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
              badge: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
              tag: "test-notification",
            },
          },
        },
      }),
    })

    const fcmResult = await fcmResponse.json()

    if (!fcmResponse.ok) {
      // Check if token is invalid/expired (NotRegistered error)
      const errorCode = fcmResult.error?.details?.[0]?.errorCode
      const errorMessage = fcmResult.error?.message || ""
      const isInvalidToken = 
        errorCode === "UNREGISTERED" || 
        errorCode === "INVALID_ARGUMENT" ||
        errorMessage.includes("NotRegistered") ||
        fcmResponse.status === 404

      if (isInvalidToken) {
        // Clear the invalid token from the database
        await supabase
          .from("user_preferences")
          .update({ push_subscription: null })
          .eq("user_id", userId)

        return NextResponse.json({
          success: false,
          error: "Your notification token has expired. This can happen if you haven't used the app in a while, cleared browser data, or reinstalled the browser. Please click 'Enable Notifications' again to get a fresh token.",
          step: "token_expired",
          tokenCleared: true,
          requiresReEnable: true,
        })
      }

      return NextResponse.json({
        success: false,
        error: "FCM delivery failed: " + JSON.stringify(fcmResult.error || fcmResult),
        step: "fcm_send",
        fcmStatus: fcmResponse.status,
      })
    }

    return NextResponse.json({
      success: true,
      message: "Test notification sent successfully!",
      fcmResponse: {
        status: fcmResponse.status,
        messageId: fcmResult.name,
      },
    })
  } catch (error) {
    console.error("[Test API] Error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        step: "unknown",
      },
      { status: 500 },
    )
  }
}

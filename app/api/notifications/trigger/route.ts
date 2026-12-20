import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// This endpoint allows client-side triggering of notifications
// It's called by the client when it detects a scheduled notification time

export async function POST(request: Request) {
  try {
    const { userId, type, mealName } = await request.json()

    if (!userId || !type) {
      return NextResponse.json({ error: "Missing userId or type" }, { status: 400 })
    }

    const supabase = await createClient()

    // Get user preferences and FCM token
    const { data: prefs, error } = await supabase.from("user_preferences").select("*").eq("user_id", userId).single()

    if (error || !prefs) {
      return NextResponse.json({ error: "User preferences not found" }, { status: 404 })
    }

    if (!prefs.notifications_enabled) {
      return NextResponse.json({ error: "Notifications disabled" }, { status: 400 })
    }

    const pushSub = prefs.push_subscription as { fcm_token?: string } | null
    const fcmToken = pushSub?.fcm_token

    if (!fcmToken) {
      return NextResponse.json({ error: "No FCM token found" }, { status: 400 })
    }

    // Determine notification content based on type
    let title = ""
    let body = ""
    let tag = ""

    switch (type) {
      case "meal":
        if (!prefs.meal_reminders_enabled) {
          return NextResponse.json({ error: "Meal reminders disabled" }, { status: 400 })
        }
        title = `${mealName} Reminder`
        body = getMealMessage(mealName)
        tag = `meal-${mealName?.toLowerCase()}`
        break
      case "hydration":
        if (!prefs.hydration_reminders_enabled) {
          return NextResponse.json({ error: "Hydration reminders disabled" }, { status: 400 })
        }
        title = "Hydration Reminder"
        body = "Time to drink some water! Stay hydrated for better health."
        tag = "hydration"
        break
      case "summary":
        if (!prefs.daily_summary_enabled) {
          return NextResponse.json({ error: "Daily summary disabled" }, { status: 400 })
        }
        title = "Daily Summary"
        body = "Great job today! Check your dashboard to see your nutrition progress."
        tag = "daily-summary"
        break
      default:
        return NextResponse.json({ error: "Invalid notification type" }, { status: 400 })
    }

    // Send the notification
    const success = await sendNotification(fcmToken, title, body, tag)

    if (success) {
      return NextResponse.json({ success: true, title, body })
    } else {
      return NextResponse.json({ error: "Failed to send notification" }, { status: 500 })
    }
  } catch (error) {
    console.error("[Trigger] Error:", error)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

function getMealMessage(mealName: string): string {
  const messages: Record<string, string> = {
    Breakfast: "Time for a nutritious breakfast! Start your day with plant power.",
    Lunch: "Lunch time! Fuel your body with wholesome nutrition.",
    Dinner: "Dinner awaits! Enjoy a delicious plant-based meal.",
    Snack: "Healthy snack time! Keep your energy up.",
  }
  return messages[mealName] || "Time for your meal!"
}

async function sendNotification(token: string, title: string, body: string, tag: string): Promise<boolean> {
  try {
    const accessToken = await getAccessToken()
    if (!accessToken) return false

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    if (!projectId) return false

    const response = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        message: {
          token,
          notification: { title, body },
          webpush: {
            notification: {
              icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
              badge: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
              tag,
              vibrate: [200, 100, 200],
            },
          },
        },
      }),
    })

    return response.ok
  } catch (error) {
    console.error("[FCM] Send error:", error)
    return false
  }
}

async function getAccessToken(): Promise<string> {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  if (!serviceAccount) return ""

  try {
    const { GoogleAuth } = await import("google-auth-library")
    const auth = new GoogleAuth({
      credentials: JSON.parse(serviceAccount),
      scopes: ["https://www.googleapis.com/auth/firebase.messaging"],
    })
    const client = await auth.getClient()
    const token = await client.getAccessToken()
    return token.token || ""
  } catch (error) {
    return ""
  }
}

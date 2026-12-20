import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// This endpoint is called by a cron job (Vercel Cron) daily
// and can also be triggered manually for testing

export async function GET(request: Request) {
  // Verify cron secret for automated calls
  const authHeader = request.headers.get("authorization")
  const url = new URL(request.url)
  const isManualTrigger = url.searchParams.get("manual") === "true"

  if (!isManualTrigger && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const supabase = await createClient()
    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
    const currentHour = now.getHours()

    const { data: users, error } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("notifications_enabled", true)
      .not("push_subscription", "is", null)

    if (error) {
      console.error("[Cron] Error fetching users:", error)
      return NextResponse.json({ error: "Database error", details: error.message }, { status: 500 })
    }

    console.log(`[Cron] Found ${users?.length || 0} users with notifications enabled`)

    const notifications: Promise<any>[] = []
    const sentTo: string[] = []

    for (const user of users || []) {
      const pushSub = user.push_subscription as { fcm_token?: string } | null
      const fcmToken = pushSub?.fcm_token

      if (!fcmToken) {
        console.log(`[Cron] User ${user.user_id} has no FCM token in push_subscription`)
        continue
      }

      // Check meal reminders
      if (user.meal_reminders_enabled) {
        const meals = [
          {
            time: user.breakfast_time,
            name: "Breakfast",
            message: "Time for a nutritious breakfast! Start your day with plant power.",
          },
          { time: user.lunch_time, name: "Lunch", message: "Lunch time! Fuel your body with wholesome nutrition." },
          { time: user.dinner_time, name: "Dinner", message: "Dinner awaits! Enjoy a delicious plant-based meal." },
          { time: user.snack_time, name: "Snack", message: "Healthy snack time! Keep your energy up." },
        ]

        for (const meal of meals) {
          if (meal.time && isTimeMatch(currentTime, meal.time)) {
            console.log(`[Cron] Sending ${meal.name} reminder to user ${user.user_id}`)
            notifications.push(
              sendNotification(fcmToken, `${meal.name} Reminder`, meal.message, `meal-${meal.name.toLowerCase()}`),
            )
            sentTo.push(`${user.user_id}:${meal.name}`)
          }
        }
      }

      // Check hydration reminders (between 7 AM and 10 PM)
      if (user.hydration_reminders_enabled && currentHour >= 7 && currentHour <= 22) {
        const interval = user.hydration_interval_hours || 2
        if (currentHour % interval === 0 && now.getMinutes() === 0) {
          console.log(`[Cron] Sending hydration reminder to user ${user.user_id}`)
          notifications.push(
            sendNotification(
              fcmToken,
              "Hydration Reminder",
              "Time to drink some water! Stay hydrated for better health.",
              "hydration",
            ),
          )
          sentTo.push(`${user.user_id}:hydration`)
        }
      }

      // Check daily summary
      if (user.daily_summary_enabled && user.daily_summary_time) {
        if (isTimeMatch(currentTime, user.daily_summary_time)) {
          console.log(`[Cron] Sending daily summary to user ${user.user_id}`)
          notifications.push(
            sendNotification(
              fcmToken,
              "Daily Summary",
              "Great job today! Check your dashboard to see your nutrition progress.",
              "daily-summary",
            ),
          )
          sentTo.push(`${user.user_id}:summary`)
        }
      }
    }

    const results = await Promise.all(notifications)
    const successCount = results.filter((r) => r === true).length

    return NextResponse.json({
      success: true,
      currentTime,
      usersChecked: users?.length || 0,
      notificationsSent: successCount,
      sentTo,
    })
  } catch (error) {
    console.error("[Cron] Error:", error)
    return NextResponse.json(
      { error: "Internal error", details: error instanceof Error ? error.message : "Unknown" },
      { status: 500 },
    )
  }
}

function isTimeMatch(current: string, target: string): boolean {
  // Target might be in HH:MM:SS format from database
  const targetTime = target.substring(0, 5)
  return current === targetTime
}

async function sendNotification(token: string, title: string, body: string, tag: string): Promise<boolean> {
  try {
    const accessToken = await getAccessToken()
    if (!accessToken) {
      console.error("[FCM] No access token available")
      return false
    }

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
    if (!projectId) {
      console.error("[FCM] No project ID configured")
      return false
    }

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

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[FCM] Send failed:", errorText)
      return false
    }

    console.log(`[FCM] Successfully sent: ${title}`)
    return true
  } catch (error) {
    console.error("[FCM] Send error:", error)
    return false
  }
}

async function getAccessToken(): Promise<string> {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  if (!serviceAccount) {
    console.error("[FCM] No service account key configured")
    return ""
  }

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
    console.error("[FCM] Token error:", error)
    return ""
  }
}

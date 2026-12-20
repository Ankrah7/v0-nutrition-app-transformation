"use client"

import { useEffect, useState, useCallback, useRef } from "react"

interface NotificationPreferences {
  mealReminders: boolean
  hydrationReminders: boolean
  dailySummary: boolean
  breakfastTime: string | null
  lunchTime: string | null
  dinnerTime: string | null
  snackTime: string | null
  hydrationInterval: number
  dailySummaryTime: string | null
}

const STORAGE_KEY = "vitavege_notification_state"

interface NotificationState {
  lastHydrationNotification: string | null
  lastMealNotifications: Record<string, string>
  lastDailySummary: string | null
}

function getStoredState(): NotificationState {
  if (typeof window === "undefined") {
    return { lastHydrationNotification: null, lastMealNotifications: {}, lastDailySummary: null }
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (e) {
    console.error("[v0] Error reading notification state:", e)
  }
  return { lastHydrationNotification: null, lastMealNotifications: {}, lastDailySummary: null }
}

function saveState(state: NotificationState) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.error("[v0] Error saving notification state:", e)
  }
}

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [isSupported, setIsSupported] = useState(false)
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null)
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const preferencesRef = useRef<NotificationPreferences | null>(null)

  useEffect(() => {
    setIsSupported("Notification" in window && "serviceWorker" in navigator)

    if ("Notification" in window) {
      setPermission(Notification.permission)
    }

    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("[v0] Service Worker registered successfully")
          setSwRegistration(registration)
        })
        .catch((error) => {
          console.error("[v0] Service Worker registration failed:", error)
        })
    }

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current)
      }
    }
  }, [])

  const requestPermission = async (): Promise<boolean> => {
    if (!isSupported) return false

    try {
      const result = await Notification.requestPermission()
      console.log("[v0] Permission result:", result)
      setPermission(result)
      return result === "granted"
    } catch (error) {
      console.error("[v0] Error requesting permission:", error)
      return false
    }
  }

  const showNotification = useCallback(
    (title: string, body: string, tag: string) => {
      console.log("[v0] Attempting to show notification:", title)

      if (Notification.permission !== "granted") {
        console.log("[v0] Notification permission not granted")
        return
      }

      try {
        if (swRegistration) {
          swRegistration.showNotification(title, {
            body,
            icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
            badge: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
            tag,
            vibrate: [200, 100, 200],
            requireInteraction: false,
          })
          console.log("[v0] Notification shown via SW")
        } else {
          new Notification(title, { body, icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png", tag })
          console.log("[v0] Notification shown via Notification API")
        }
      } catch (error) {
        console.error("[v0] Error showing notification:", error)
      }
    },
    [swRegistration],
  )

  const checkAndSendNotifications = useCallback(() => {
    const prefs = preferencesRef.current
    if (!prefs || Notification.permission !== "granted") return

    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
    const today = now.toISOString().split("T")[0]
    const state = getStoredState()

    console.log("[v0] Checking notifications at", currentTime)

    // Check meal reminders
    if (prefs.mealReminders) {
      const meals = [
        { name: "Breakfast", time: prefs.breakfastTime, message: "Time for a nutritious breakfast!" },
        { name: "Lunch", time: prefs.lunchTime, message: "Lunch time! Fuel your body with plant power." },
        { name: "Dinner", time: prefs.dinnerTime, message: "Dinner awaits! Enjoy a wholesome meal." },
        { name: "Snack", time: prefs.snackTime, message: "Healthy snack time! Keep your energy up." },
      ]

      for (const meal of meals) {
        if (!meal.time) continue

        const mealTime = meal.time.substring(0, 5) // Get HH:MM format
        const lastSent = state.lastMealNotifications[meal.name]

        // Check if current time matches meal time (within 1 minute window)
        if (isTimeMatch(currentTime, mealTime) && lastSent !== today) {
          console.log("[v0] Sending meal notification for", meal.name)
          showNotification(`${meal.name} Reminder`, meal.message, `meal-${meal.name.toLowerCase()}`)
          state.lastMealNotifications[meal.name] = today
          saveState(state)
        }
      }
    }

    // Check hydration reminders
    if (prefs.hydrationReminders && prefs.hydrationInterval > 0) {
      const hour = now.getHours()
      // Only between 7 AM and 10 PM
      if (hour >= 7 && hour <= 22) {
        const intervalMs = prefs.hydrationInterval * 60 * 60 * 1000
        const lastHydration = state.lastHydrationNotification ? new Date(state.lastHydrationNotification).getTime() : 0
        const timeSinceLast = now.getTime() - lastHydration

        if (timeSinceLast >= intervalMs) {
          console.log("[v0] Sending hydration notification")
          showNotification(
            "Hydration Reminder",
            "Time to drink some water! Stay hydrated for better health.",
            "hydration",
          )
          state.lastHydrationNotification = now.toISOString()
          saveState(state)
        }
      }
    }

    // Check daily summary
    if (prefs.dailySummary && prefs.dailySummaryTime) {
      const summaryTime = prefs.dailySummaryTime.substring(0, 5)
      if (isTimeMatch(currentTime, summaryTime) && state.lastDailySummary !== today) {
        console.log("[v0] Sending daily summary notification")
        showNotification(
          "Daily Summary",
          "Great job today! Check your dashboard to see your nutrition progress.",
          "daily-summary",
        )
        state.lastDailySummary = today
        saveState(state)
      }
    }
  }, [showNotification])

  const scheduleNotifications = useCallback(
    (preferences: NotificationPreferences) => {
      console.log("[v0] Scheduling notifications with preferences:", preferences)
      preferencesRef.current = preferences

      // Clear existing interval
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current)
      }

      // Check immediately
      setTimeout(() => checkAndSendNotifications(), 1000)

      // Check every minute for scheduled notifications
      checkIntervalRef.current = setInterval(() => {
        checkAndSendNotifications()
      }, 60000) // Check every minute

      // Also check when page becomes visible
      const handleVisibilityChange = () => {
        if (document.visibilityState === "visible") {
          console.log("[v0] Page visible, checking notifications")
          checkAndSendNotifications()
        }
      }
      document.addEventListener("visibilitychange", handleVisibilityChange)

      console.log("[v0] Notification scheduler active")
    },
    [checkAndSendNotifications],
  )

  const sendTestNotification = useCallback(() => {
    showNotification(
      "VitaVege Test",
      "Notifications are working! You will receive meal and hydration reminders.",
      "test",
    )
  }, [showNotification])

  return {
    permission,
    isSupported,
    requestPermission,
    sendNotification: showNotification,
    scheduleNotifications,
    sendTestNotification,
  }
}

// Helper to check if times match within a 1-minute window
function isTimeMatch(current: string, target: string): boolean {
  const [currentHour, currentMin] = current.split(":").map(Number)
  const [targetHour, targetMin] = target.split(":").map(Number)

  const currentTotal = currentHour * 60 + currentMin
  const targetTotal = targetHour * 60 + targetMin

  // Match if within same minute
  return currentTotal === targetTotal
}

"use client"

import { useEffect, useRef, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

interface SchedulerPreferences {
  notifications_enabled: boolean
  meal_reminders_enabled: boolean
  hydration_reminders_enabled: boolean
  daily_summary_enabled: boolean
  breakfast_time: string | null
  lunch_time: string | null
  dinner_time: string | null
  snack_time: string | null
  hydration_interval_hours: number
  daily_summary_time: string | null
}

const STORAGE_KEY = "vitavege_last_notifications"

export function useNotificationScheduler(user: User | null) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const preferencesRef = useRef<SchedulerPreferences | null>(null)

  const getLastNotifications = useCallback((): Record<string, string> => {
    if (typeof window === "undefined") return {}
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
    } catch {
      return {}
    }
  }, [])

  const setLastNotification = useCallback(
    (type: string) => {
      if (typeof window === "undefined") return
      const last = getLastNotifications()
      last[type] = new Date().toISOString()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(last))
    },
    [getLastNotifications],
  )

  const wasNotificationSentToday = useCallback(
    (type: string): boolean => {
      const last = getLastNotifications()
      if (!last[type]) return false
      const lastDate = new Date(last[type]).toDateString()
      const today = new Date().toDateString()
      return lastDate === today
    },
    [getLastNotifications],
  )

  const wasHydrationSentThisInterval = useCallback(
    (intervalHours: number): boolean => {
      const last = getLastNotifications()
      if (!last["hydration"]) return false
      const lastTime = new Date(last["hydration"]).getTime()
      const now = Date.now()
      const intervalMs = intervalHours * 60 * 60 * 1000
      return now - lastTime < intervalMs
    },
    [getLastNotifications],
  )

  const triggerNotification = useCallback(
    async (type: string, mealName?: string) => {
      if (!user) return

      try {
        const response = await fetch("/api/notifications/trigger", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id, type, mealName }),
        })

        if (response.ok) {
          const key = type === "meal" ? `meal-${mealName?.toLowerCase()}` : type
          setLastNotification(key)
          console.log(`[Scheduler] Triggered ${type} notification`)
        }
      } catch (error) {
        console.error("[Scheduler] Trigger error:", error)
      }
    },
    [user, setLastNotification],
  )

  const checkAndSendNotifications = useCallback(() => {
    const prefs = preferencesRef.current
    if (!prefs || !prefs.notifications_enabled) return

    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
    const currentHour = now.getHours()

    // Check meal reminders
    if (prefs.meal_reminders_enabled) {
      const meals = [
        { time: prefs.breakfast_time, name: "Breakfast" },
        { time: prefs.lunch_time, name: "Lunch" },
        { time: prefs.dinner_time, name: "Dinner" },
        { time: prefs.snack_time, name: "Snack" },
      ]

      for (const meal of meals) {
        if (meal.time) {
          const mealTime = meal.time.substring(0, 5)
          const notifKey = `meal-${meal.name.toLowerCase()}`

          if (currentTime === mealTime && !wasNotificationSentToday(notifKey)) {
            triggerNotification("meal", meal.name)
          }
        }
      }
    }

    // Check hydration reminders (7 AM - 10 PM)
    if (prefs.hydration_reminders_enabled && currentHour >= 7 && currentHour <= 22) {
      const interval = prefs.hydration_interval_hours || 2

      if (!wasHydrationSentThisInterval(interval)) {
        triggerNotification("hydration")
      }
    }

    // Check daily summary
    if (prefs.daily_summary_enabled && prefs.daily_summary_time) {
      const summaryTime = prefs.daily_summary_time.substring(0, 5)

      if (currentTime === summaryTime && !wasNotificationSentToday("summary")) {
        triggerNotification("summary")
      }
    }
  }, [wasNotificationSentToday, wasHydrationSentThisInterval, triggerNotification])

  // Fetch preferences and start scheduler
  useEffect(() => {
    if (!user) return

    const supabase = createClient()

    const fetchAndSchedule = async () => {
      const { data } = await supabase
        .from("user_preferences")
        .select(
          "notifications_enabled, meal_reminders_enabled, hydration_reminders_enabled, daily_summary_enabled, breakfast_time, lunch_time, dinner_time, snack_time, hydration_interval_hours, daily_summary_time",
        )
        .eq("user_id", user.id)
        .single()

      if (data) {
        preferencesRef.current = data as SchedulerPreferences

        // Clear existing interval
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }

        // Only start scheduler if notifications are enabled
        if (data.notifications_enabled) {
          // Check immediately
          checkAndSendNotifications()

          // Then check every minute
          intervalRef.current = setInterval(checkAndSendNotifications, 60000)
        }
      }
    }

    fetchAndSchedule()

    // Also check when tab becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && preferencesRef.current?.notifications_enabled) {
        checkAndSendNotifications()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [user, checkAndSendNotifications])

  return null
}

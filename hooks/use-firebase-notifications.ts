"use client"

import { useEffect, useState, useCallback } from "react"
import { requestFCMToken, onForegroundMessage } from "@/lib/firebase/config"
import { toast } from "@/hooks/use-toast"

interface NotificationState {
  permission: NotificationPermission
  fcmToken: string | null
  isSupported: boolean
  isLoading: boolean
}

export function useFirebaseNotifications() {
  const [state, setState] = useState<NotificationState>({
    permission: "default",
    fcmToken: null,
    isSupported: false,
    isLoading: true,
  })

  useEffect(() => {
    // Check if notifications are supported
    const isSupported = typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator

    setState((prev) => ({
      ...prev,
      isSupported,
      permission: isSupported ? Notification.permission : "denied",
      isLoading: false,
    }))

    // Register Firebase service worker
    if (isSupported) {
      registerServiceWorker()
    }

    // Listen for foreground messages
    const unsubscribe = onForegroundMessage((payload) => {
      // Show toast for foreground notifications
      toast({
        title: payload.notification?.title || "VitaVege",
        description: payload.notification?.body || "You have a new notification",
      })

      // Also show native notification if app is focused
      if (Notification.permission === "granted") {
        new Notification(payload.notification?.title || "VitaVege", {
          body: payload.notification?.body,
          icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
        })
      }
    })

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe()
      }
    }
  }, [])

  const registerServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js")
      console.log("[FCM] Service worker registered:", registration)
    } catch (error) {
      console.error("[FCM] Service worker registration failed:", error)
    }
  }

  const requestPermissionAndToken = useCallback(async (): Promise<string | null> => {
    if (!state.isSupported) {
      toast({
        title: "Not Supported",
        description: "Push notifications are not supported in this browser",
        variant: "destructive",
      })
      return null
    }

    setState((prev) => ({ ...prev, isLoading: true }))

    try {
      const token = await requestFCMToken()

      if (token) {
        setState((prev) => ({
          ...prev,
          permission: "granted",
          fcmToken: token,
          isLoading: false,
        }))
        return token
      } else {
        setState((prev) => ({
          ...prev,
          permission: Notification.permission,
          isLoading: false,
        }))

        if (Notification.permission === "denied") {
          toast({
            title: "Permission Denied",
            description: "Enable notifications in your browser settings",
            variant: "destructive",
          })
        }
        return null
      }
    } catch (error) {
      console.error("[FCM] Error:", error)
      setState((prev) => ({ ...prev, isLoading: false }))
      toast({
        title: "Error",
        description: "Failed to enable notifications",
        variant: "destructive",
      })
      return null
    }
  }, [state.isSupported])

  const sendTestNotification = useCallback(async () => {
    if (Notification.permission !== "granted") {
      const token = await requestPermissionAndToken()
      if (!token) return
    }

    // Show a local notification for testing
    try {
      const registration = await navigator.serviceWorker.ready
      await registration.showNotification("VitaVege Test", {
        body: "Notifications are working! You'll receive meal and hydration reminders.",
        icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
        badge: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
        tag: "test-notification",
        vibrate: [200, 100, 200],
      })

      toast({
        title: "Test Sent",
        description: "Check your notification panel!",
      })
    } catch (error) {
      console.error("[FCM] Test notification error:", error)
      // Fallback to regular notification
      new Notification("VitaVege Test", {
        body: "Notifications are working! You'll receive meal and hydration reminders.",
        icon: "https://fpxbparpbhwfomvfubmx.supabase.co/storage/v1/object/public/app-images/logo-official-removebg.png",
      })
    }
  }, [requestPermissionAndToken])

  return {
    ...state,
    requestPermissionAndToken,
    sendTestNotification,
  }
}

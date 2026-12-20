import { initializeApp, getApps } from "firebase/app"
import { getMessaging, getToken, onMessage, type Messaging } from "firebase/messaging"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Initialize Firebase only on client side
let messaging: Messaging | null = null

export function getFirebaseApp() {
  if (typeof window === "undefined") return null

  if (getApps().length === 0) {
    return initializeApp(firebaseConfig)
  }
  return getApps()[0]
}

export function getFirebaseMessaging(): Messaging | null {
  if (typeof window === "undefined") return null
  if (!("Notification" in window)) return null

  if (!messaging) {
    const app = getFirebaseApp()
    if (app) {
      try {
        messaging = getMessaging(app)
      } catch (error) {
        console.error("[Firebase] Error initializing messaging:", error)
        return null
      }
    }
  }
  return messaging
}

export async function requestFCMToken(): Promise<string | null> {
  const messaging = getFirebaseMessaging()
  if (!messaging) {
    console.error("[Firebase] Messaging not available")
    return null
  }

  try {
    // Request notification permission first
    const permission = await Notification.requestPermission()
    if (permission !== "granted") {
      console.log("[Firebase] Notification permission denied")
      return null
    }

    // Get FCM token
    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    })

    if (token) {
      console.log("[Firebase] FCM Token obtained:", token.substring(0, 20) + "...")
      return token
    } else {
      console.log("[Firebase] No FCM token available")
      return null
    }
  } catch (error) {
    console.error("[Firebase] Error getting FCM token:", error)
    return null
  }
}

export function onForegroundMessage(callback: (payload: any) => void) {
  const messaging = getFirebaseMessaging()
  if (!messaging) return () => {}

  return onMessage(messaging, (payload) => {
    console.log("[Firebase] Foreground message received:", payload)
    callback(payload)
  })
}

export { getToken, onMessage }

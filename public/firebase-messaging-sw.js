// Firebase Messaging Service Worker
// This handles push notifications when the app is in background or closed

importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js")
importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js")

// Declare the firebase variable before using it
const firebase = self.firebase

// Note: These values are public and safe to expose in the service worker
firebase.initializeApp({
  apiKey: "AIzaSyDJjc8VIzJSPvQCG5iL1v6fy52E45KJi_8",
  authDomain: "vitavege-nutrition.firebaseapp.com",
  projectId: "vitavege-nutrition",
  storageBucket: "vitavege-nutrition.firebasestorage.app",
  messagingSenderId: "631498312798",
  appId: "1:631498312798:web:9287d59a982bec8fd8fadf",
})

const messaging = firebase.messaging()

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log("[Firebase SW] Received background message:", payload)

  const notificationTitle = payload.notification?.title || "VitaVege Reminder"
  const notificationOptions = {
    body: payload.notification?.body || "You have a new notification",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: payload.data?.tag || "vitavege-notification",
    vibrate: [200, 100, 200],
    data: payload.data,
    actions: [
      { action: "open", title: "Open App" },
      { action: "dismiss", title: "Dismiss" },
    ],
  }

  self.registration.showNotification(notificationTitle, notificationOptions)
})

// Handle notification click
self.addEventListener("notificationclick", (event) => {
  console.log("[Firebase SW] Notification clicked:", event)

  event.notification.close()

  if (event.action === "dismiss") {
    return
  }

  // Open the app
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // If app is already open, focus it
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          return client.focus()
        }
      }
      // Otherwise open new window
      if (clients.openWindow) {
        const path = event.notification.data?.path || "/dashboard"
        return clients.openWindow(path)
      }
    }),
  )
})

// Handle push events directly (fallback)
self.addEventListener("push", (event) => {
  console.log("[Firebase SW] Push event received")

  if (event.data) {
    try {
      const data = event.data.json()
      console.log("[Firebase SW] Push data:", data)

      if (data.notification) {
        const notificationTitle = data.notification.title || "VitaVege"
        const notificationOptions = {
          body: data.notification.body || "You have a notification",
          icon: "/icon-192.png",
          badge: "/icon-192.png",
          tag: data.data?.tag || "vitavege-push",
          vibrate: [200, 100, 200],
          data: data.data,
        }

        event.waitUntil(self.registration.showNotification(notificationTitle, notificationOptions))
      }
    } catch (e) {
      console.log("[Firebase SW] Push text:", event.data.text())
    }
  }
})

console.log("[Firebase SW] Service worker loaded and initialized")

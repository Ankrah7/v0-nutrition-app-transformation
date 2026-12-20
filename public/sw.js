// VitaVege Service Worker for Push Notifications and Offline Support

const CACHE_NAME = "vitavege-v2"
const STATIC_ASSETS = [
  "/",
  "/dashboard",
  "/meal-planner",
  "/daily-dozen",
  "/fiber-tracker",
  "/grocery-list",
  "/offline",
  "/placeholder.svg",
  "/logo.png",
]

const API_CACHE_NAME = "vitavege-api-v1"
const CACHEABLE_API_ROUTES = [
  "/api/recipes",
  "/api/menu",
]

console.log("[SW] Service Worker loaded")

// Install event - cache static assets
self.addEventListener("install", (event) => {
  console.log("[SW] Installing...")
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[SW] Caching static assets")
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.log("[SW] Cache addAll error:", err)
      })
    })
  )
  self.skipWaiting()
})

// Activate event - clean old caches
self.addEventListener("activate", (event) => {
  console.log("[SW] Activating...")
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== API_CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    })
  )
  event.waitUntil(clients.claim())
})

// Fetch event - network first, fallback to cache
self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests
  if (request.method !== "GET") return

  // Handle API requests with stale-while-revalidate
  if (CACHEABLE_API_ROUTES.some((route) => url.pathname.startsWith(route))) {
    event.respondWith(
      caches.open(API_CACHE_NAME).then((cache) => {
        return fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone())
            }
            return response
          })
          .catch(() => cache.match(request))
      })
    )
    return
  }

  // Handle navigation requests
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .catch(() => caches.match(request))
        .then((response) => response || caches.match("/offline"))
    )
    return
  }

  // Handle static assets - cache first
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse
      return fetch(request).then((response) => {
        // Cache successful responses for static assets
        if (response.ok && (url.pathname.match(/\.(js|css|png|jpg|svg|ico|woff2?)$/))) {
          const responseClone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone))
        }
        return response
      })
    })
  )
})

// Store scheduled notifications
let scheduledNotifications = {}

// Message handler for scheduling notifications
self.addEventListener("message", (event) => {
  console.log("[SW] Message received:", event.data)

  if (event.data.type === "SCHEDULE_NOTIFICATIONS") {
    const prefs = event.data.preferences
    console.log("[SW] Scheduling with preferences:", prefs)

    // Clear existing scheduled notifications
    Object.values(scheduledNotifications).forEach((timeoutId) => {
      if (typeof timeoutId === "number") {
        clearTimeout(timeoutId)
        clearInterval(timeoutId)
      }
    })
    scheduledNotifications = {}

    if (prefs.mealReminders) {
      scheduleMealReminder("breakfast", prefs.breakfastTime, "Time for a nutritious breakfast!")
      scheduleMealReminder("lunch", prefs.lunchTime, "Lunch time! Fuel your body with plant power.")
      scheduleMealReminder("dinner", prefs.dinnerTime, "Dinner awaits! Enjoy a wholesome meal.")
      scheduleMealReminder("snack", prefs.snackTime, "Healthy snack time! Keep your energy up.")
    }

    if (prefs.hydrationReminders) {
      scheduleHydrationReminders(prefs.hydrationInterval)
    }

    if (prefs.dailySummary) {
      scheduleDailySummary(prefs.dailySummaryTime)
    }

    showNotification("Notifications Scheduled", "Your meal and hydration reminders are now active!", "schedule-confirm")
  }
})

function scheduleMealReminder(meal, time, message) {
  if (!time) {
    console.log("[SW] No time set for", meal)
    return
  }

  const timeParts = time.split(":")
  const hours = Number.parseInt(timeParts[0], 10)
  const minutes = Number.parseInt(timeParts[1], 10)

  console.log("[SW] Scheduling", meal, "at", hours, ":", minutes)

  const now = new Date()
  const scheduledTime = new Date()
  scheduledTime.setHours(hours, minutes, 0, 0)

  // If time has passed today, schedule for tomorrow
  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1)
  }

  const delay = scheduledTime.getTime() - now.getTime()
  console.log("[SW]", meal, "scheduled in", Math.round(delay / 1000 / 60), "minutes")

  scheduledNotifications[meal] = setTimeout(() => {
    showNotification(`${meal.charAt(0).toUpperCase() + meal.slice(1)} Reminder`, message, "meal-" + meal)
    // Reschedule for next day
    scheduleMealReminder(meal, time, message)
  }, delay)
}

function scheduleHydrationReminders(intervalHours) {
  if (!intervalHours) {
    console.log("[SW] No hydration interval set")
    return
  }

  const interval = intervalHours * 60 * 60 * 1000 // Convert to milliseconds
  console.log("[SW] Hydration interval:", intervalHours, "hours")

  function sendHydrationReminder() {
    const hour = new Date().getHours()
    // Only send between 7 AM and 10 PM
    if (hour >= 7 && hour <= 22) {
      console.log("[SW] Sending hydration reminder")
      showNotification("Hydration Reminder", "Time to drink some water! Stay hydrated for better health.", "hydration")
    }
  }

  scheduledNotifications["hydration"] = setInterval(sendHydrationReminder, interval)
  // Send first reminder after interval
  setTimeout(sendHydrationReminder, interval)
}

function scheduleDailySummary(time) {
  if (!time) {
    console.log("[SW] No daily summary time set")
    return
  }

  const timeParts = time.split(":")
  const hours = Number.parseInt(timeParts[0], 10)
  const minutes = Number.parseInt(timeParts[1], 10)

  console.log("[SW] Scheduling daily summary at", hours, ":", minutes)

  const now = new Date()
  const scheduledTime = new Date()
  scheduledTime.setHours(hours, minutes, 0, 0)

  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1)
  }

  const delay = scheduledTime.getTime() - now.getTime()

  scheduledNotifications["summary"] = setTimeout(() => {
    showNotification(
      "Daily Summary",
      "Great job today! Check your dashboard to see your nutrition progress.",
      "summary",
    )
    scheduleDailySummary(time)
  }, delay)
}

function showNotification(title, body, tag) {
  console.log("[SW] Showing notification:", title, body)
  self.registration.showNotification(title, {
    body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag,
    vibrate: [200, 100, 200],
    requireInteraction: false,
    actions: [
      { action: "open", title: "Open App" },
      { action: "dismiss", title: "Dismiss" },
    ],
  })
}

// Handle notification clicks
self.addEventListener("notificationclick", (event) => {
  console.log("[SW] Notification clicked:", event.action)
  event.notification.close()

  if (event.action === "open" || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: "window" }).then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            return client.focus()
          }
        }
        if (clients.openWindow) {
          return clients.openWindow("/dashboard")
        }
      }),
    )
  }
})

// Push event for server-sent notifications
self.addEventListener("push", (event) => {
  console.log("[SW] Push event received")
  if (!event.data) return

  const data = event.data.json()
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon || "/icon-192.png",
      badge: "/icon-192.png",
      tag: data.tag,
      data: data.data,
    }),
  )
})

import { NextRequest, NextResponse } from "next/server"

// Use Firebase Cloud Messaging HTTP v1 API directly instead of firebase-admin
// This avoids the large firebase-admin dependency

interface FCMMessage {
  message: {
    token: string
    notification?: {
      title: string
      body: string
    }
    data?: Record<string, string>
    webpush?: {
      notification?: {
        icon?: string
        badge?: string
        vibrate?: number[]
        requireInteraction?: boolean
        actions?: Array<{ action: string; title: string }>
      }
      fcm_options?: {
        link?: string
      }
    }
  }
}

async function getAccessToken(): Promise<string> {
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  if (!serviceAccountKey) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY not configured")
  }

  const serviceAccount = JSON.parse(serviceAccountKey)
  
  // Create JWT for service account
  const now = Math.floor(Date.now() / 1000)
  const header = { alg: "RS256", typ: "JWT" }
  const payload = {
    iss: serviceAccount.client_email,
    sub: serviceAccount.client_email,
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
    scope: "https://www.googleapis.com/auth/firebase.messaging"
  }

  // Base64url encode
  const base64url = (obj: object) => {
    return Buffer.from(JSON.stringify(obj))
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "")
  }

  const unsignedToken = `${base64url(header)}.${base64url(payload)}`
  
  // Sign with RSA private key
  const crypto = await import("crypto")
  const sign = crypto.createSign("RSA-SHA256")
  sign.update(unsignedToken)
  const signature = sign.sign(serviceAccount.private_key, "base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "")

  const jwt = `${unsignedToken}.${signature}`

  // Exchange JWT for access token
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
  })

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text()
    throw new Error(`Failed to get access token: ${error}`)
  }

  const tokenData = await tokenResponse.json()
  return tokenData.access_token
}

export async function POST(request: NextRequest) {
  try {
    const { token, title, body, data } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 })
    }

    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    if (!serviceAccountKey) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 500 })
    }

    const serviceAccount = JSON.parse(serviceAccountKey)
    const projectId = serviceAccount.project_id

    const accessToken = await getAccessToken()

    const fcmMessage: FCMMessage = {
      message: {
        token,
        notification: {
          title: title || "VitaVege",
          body: body || ""
        },
        data: data ? Object.fromEntries(
          Object.entries(data).map(([k, v]) => [k, String(v)])
        ) : undefined,
        webpush: {
          notification: {
            icon: "/icons/icon-192x192.png",
            badge: "/icons/badge-72x72.png",
            vibrate: [200, 100, 200],
            requireInteraction: true,
            actions: [
              { action: "view", title: "View" },
              { action: "dismiss", title: "Dismiss" }
            ]
          },
          fcm_options: {
            link: data?.url || "/"
          }
        }
      }
    }

    const response = await fetch(
      `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(fcmMessage)
      }
    )

    if (!response.ok) {
      const errorData = await response.json()
      const errorCode = errorData.error?.details?.[0]?.errorCode
      const errorMessage = errorData.error?.message || ""
      
      // Check for various indicators of invalid/expired tokens
      const isInvalidToken = 
        errorCode === "UNREGISTERED" || 
        errorCode === "INVALID_ARGUMENT" ||
        errorMessage.includes("NotRegistered") ||
        errorMessage.includes("not a valid FCM registration token") ||
        response.status === 404
      
      if (isInvalidToken) {
        return NextResponse.json({ 
          success: false, 
          error: "Invalid or expired token",
          shouldRemoveToken: true 
        }, { status: 400 })
      }

      throw new Error(errorData.error?.message || "FCM send failed")
    }

    const result = await response.json()

    return NextResponse.json({ 
      success: true, 
      messageId: result.name 
    })
  } catch (error: any) {
    console.error("Push notification error:", error)
    return NextResponse.json({ 
      success: false, 
      error: error.message || "Failed to send notification" 
    }, { status: 500 })
  }
}

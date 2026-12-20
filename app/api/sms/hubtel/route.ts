import { NextRequest, NextResponse } from "next/server"

// Hubtel SMS API integration
// Documentation: https://developers.hubtel.com/reference/sendmessage

interface HubtelSMSRequest {
  to: string
  message: string
  from?: string
}

interface HubtelSMSResponse {
  success: boolean
  messageId?: string
  error?: string
}

// Format Ghana phone number to international format
function formatGhanaPhone(phone: string): string {
  const clean = phone.replace(/\D/g, "")
  if (clean.startsWith("233")) return clean
  if (clean.startsWith("0")) return `233${clean.slice(1)}`
  return `233${clean}`
}

export async function POST(request: NextRequest): Promise<NextResponse<HubtelSMSResponse>> {
  try {
    const body: HubtelSMSRequest = await request.json()
    const { to, message, from = "VitaVege" } = body

    if (!to || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: to, message" },
        { status: 400 }
      )
    }

    const clientId = process.env.HUBTEL_CLIENT_ID
    const clientSecret = process.env.HUBTEL_CLIENT_SECRET

    if (!clientId || !clientSecret) {
      console.error("[Hubtel SMS] Missing API credentials")
      return NextResponse.json(
        { success: false, error: "SMS service not configured" },
        { status: 500 }
      )
    }

    const formattedPhone = formatGhanaPhone(to)
    
    // Hubtel SMS API endpoint
    const hubtelUrl = "https://smsc.hubtel.com/v1/messages/send"
    
    // Basic auth credentials
    const authString = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")

    const response = await fetch(hubtelUrl, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${authString}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        From: from,
        To: formattedPhone,
        Content: message,
        // Optional: Set to true for delivery reports
        RegisteredDelivery: true,
      }),
    })

    const responseData = await response.json()

    if (!response.ok) {
      console.error("[Hubtel SMS] API error:", responseData)
      return NextResponse.json(
        { 
          success: false, 
          error: responseData.Message || responseData.message || "Failed to send SMS" 
        },
        { status: response.status }
      )
    }

    console.log(`[Hubtel SMS] Sent to ${formattedPhone}: ${message.substring(0, 50)}...`)

    return NextResponse.json({
      success: true,
      messageId: responseData.MessageId || responseData.messageId,
    })

  } catch (error: any) {
    console.error("[Hubtel SMS] Error:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

// GET endpoint to check SMS service status
export async function GET(): Promise<NextResponse> {
  const clientId = process.env.HUBTEL_CLIENT_ID
  const clientSecret = process.env.HUBTEL_CLIENT_SECRET

  return NextResponse.json({
    configured: !!(clientId && clientSecret),
    provider: "Hubtel",
  })
}

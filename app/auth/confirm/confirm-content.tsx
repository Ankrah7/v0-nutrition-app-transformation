"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { exchangeAuthCode } from "@/app/actions/confirm"

export function ConfirmContent() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    const confirmEmail = async () => {
      try {
        const code = searchParams.get("code")

        if (!code) {
          throw new Error("No confirmation code found in URL")
        }

        console.log("[v0] Starting email confirmation with code")

        const result = await exchangeAuthCode(code)

        if (!result.success) {
          throw new Error(result.error || "Failed to confirm email")
        }

        setStatus("success")
        setMessage("Email confirmed! Redirecting to meal planner...")
      } catch (error) {
        setStatus("error")
        const errorMessage = error instanceof Error ? error.message : "Failed to confirm email"
        setMessage(errorMessage)
        console.error("[v0] Confirmation error:", errorMessage)
      }
    }

    confirmEmail()
  }, [searchParams])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader className="space-y-4 text-center">
            {status === "success" && (
              <>
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
                <CardTitle className="text-2xl text-green-800">Email Confirmed!</CardTitle>
              </>
            )}
            {status === "error" && (
              <>
                <AlertCircle className="h-12 w-12 text-red-600 mx-auto" />
                <CardTitle className="text-2xl text-red-800">Confirmation Failed</CardTitle>
              </>
            )}
            {status === "loading" && (
              <>
                <div className="h-12 w-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto" />
                <CardTitle className="text-2xl text-green-800">Confirming Email...</CardTitle>
              </>
            )}
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-gray-600">{message || "Please wait while we confirm your email..."}</p>
            {status === "error" && (
              <div className="space-y-3">
                <p className="text-sm text-gray-500">If this persists, try logging in instead</p>
                <Link href="/auth/login">
                  <Button className="w-full bg-green-600 hover:bg-green-700">Return to Login</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

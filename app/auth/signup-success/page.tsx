"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Mail, CheckCircle } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg border-green-200">
          <CardHeader className="space-y-4 text-center">
            <div className="flex justify-center">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
            <CardTitle className="text-3xl text-green-800">Account Created!</CardTitle>
            <CardDescription>Welcome to VitaVege</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-2">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-800">Verify your email</p>
                  <p className="text-sm text-green-700">
                    Check your inbox for a confirmation email. Click the link to verify your account.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-600 text-center">After confirming your email, you'll be able to:</p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Create personalized meal plans
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Save your preferences
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span> Track your nutrition progress
              </li>
            </ul>

            <Link href="/">
              <Button className="w-full bg-green-600 hover:bg-green-700">Return to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

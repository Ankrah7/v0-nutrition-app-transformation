"use client"

import { Suspense } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { ConfirmContent } from "./confirm-content"

function ConfirmLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader className="space-y-4 text-center">
            <Loader2 className="h-12 w-12 text-green-600 animate-spin mx-auto" />
            <CardTitle className="text-2xl text-green-800">Confirming Email...</CardTitle>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={<ConfirmLoading />}>
      <ConfirmContent />
    </Suspense>
  )
}

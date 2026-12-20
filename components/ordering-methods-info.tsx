"use client"

import { OrderingMethodSelector } from "./ordering-method-selector"

interface OrderingMethodsInfoProps {
  showSelector?: boolean
  selectedMethod?: string
  onMethodChange?: (method: string) => void
}

export function OrderingMethodsInfo({ 
  showSelector = false, 
  selectedMethod = "cart",
  onMethodChange = () => {} 
}: OrderingMethodsInfoProps) {
  return (
    <div className="space-y-6">
      {/* Info Banner */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
        <h3 className="font-semibold text-foreground mb-2">Multiple Ways to Order</h3>
        <p className="text-sm text-muted-foreground">
          We offer several convenient ordering methods to suit your preferences. Choose the one that works best for you during checkout.
        </p>
      </div>

      {/* Selector if enabled */}
      {showSelector && (
        <OrderingMethodSelector
          value={selectedMethod}
          onChange={onMethodChange}
          autoSavePreference={false}
        />
      )}
    </div>
  )
}

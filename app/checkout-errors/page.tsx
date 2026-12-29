"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, CheckCircle2, XCircle, AlertTriangle } from "lucide-react"

interface CheckoutError {
  code: string
  title: string
  description: string
  type: "validation" | "promo" | "database" | "payment" | "system"
  userMessage: string
  technicalDetails: string
  solutions: string[]
}

const CHECKOUT_ERRORS: CheckoutError[] = [
  // Validation Errors
  {
    code: "MISSING_NAME",
    title: "Missing Full Name",
    description: "User did not provide their full name",
    type: "validation",
    userMessage: "Please fill in your name and phone number",
    technicalDetails: "address.fullName is empty or undefined",
    solutions: [
      "Enter your full name in the checkout form",
      "Ensure name field is not blank",
      "Try refreshing the page and re-entering your information"
    ]
  },
  {
    code: "MISSING_PHONE",
    title: "Missing Phone Number",
    description: "User did not provide a phone number",
    type: "validation",
    userMessage: "Please fill in your name and phone number",
    technicalDetails: "address.phone is empty or undefined",
    solutions: [
      "Enter a valid phone number",
      "Ensure phone field includes country code if required",
      "Check that phone number format is correct"
    ]
  },
  {
    code: "MISSING_ADDRESS",
    title: "Missing Delivery Address",
    description: "User selected delivery but did not provide an address",
    type: "validation",
    userMessage: "Please provide a delivery address",
    technicalDetails: "deliveryMethod === 'delivery' AND address.address is empty",
    solutions: [
      "Enter your full delivery address",
      "Include street name, house number, and landmark",
      "Select pickup instead of delivery if you prefer"
    ]
  },

  // Promo Code Errors
  {
    code: "PROMO_MINIMUM_NOT_MET",
    title: "Minimum Order Amount Not Met",
    description: "Order subtotal is below the minimum required for the promo code",
    type: "promo",
    userMessage: "This promo requires a minimum order of GHS [amount]",
    technicalDetails: "promo.min_order_amount > subtotal",
    solutions: [
      "Add more items to your cart to reach the minimum order amount",
      "Use a different promo code with no minimum",
      "Remove the promo code and place the order"
    ]
  },
  {
    code: "INVALID_PROMO_CODE",
    title: "Invalid Promo Code",
    description: "Promo code does not exist, is expired, or is inactive",
    type: "promo",
    userMessage: "This promo code is not valid or has expired",
    technicalDetails: "Promo query returns null OR is_active = false",
    solutions: [
      "Check the promo code spelling",
      "Verify the promo code has not expired",
      "Try a different promo code",
      "Contact support for available promo codes"
    ]
  },

  // Database Errors
  {
    code: "ORDER_INSERT_FAILED",
    title: "Order Creation Failed",
    description: "Failed to create order record in database",
    type: "database",
    userMessage: "There was an error placing your order. Please try again.",
    technicalDetails: "orderError from Supabase insert into orders table",
    solutions: [
      "Check your internet connection",
      "Ensure all required fields are filled",
      "Try placing the order again",
      "Contact support if problem persists"
    ]
  },
  {
    code: "ORDER_ITEMS_INSERT_FAILED",
    title: "Order Items Creation Failed",
    description: "Failed to create order items in database",
    type: "database",
    userMessage: "There was an error placing your order. Please try again.",
    technicalDetails: "itemsError from Supabase insert into order_items table",
    solutions: [
      "Verify all items in your cart are valid",
      "Check cart is not empty",
      "Refresh the page and try again",
      "Contact support if problem persists"
    ]
  },
  {
    code: "RLS_POLICY_VIOLATION",
    title: "Row Level Security Policy Violation",
    description: "User does not have permission to create orders or order items",
    type: "database",
    userMessage: "There was an error placing your order. Please try again.",
    technicalDetails: "new row violates row-level security policy for table 'orders' or 'order_items'",
    solutions: [
      "Clear browser cache and cookies",
      "Try in a different browser",
      "Sign out and sign back in",
      "Contact support if problem persists"
    ]
  },

  // Payment Errors
  {
    code: "PAYMENT_INIT_FAILED",
    title: "Payment Initialization Failed",
    description: "Failed to initialize payment with Paystack",
    type: "payment",
    userMessage: "There was an error placing your order. Please try again.",
    technicalDetails: "paymentResponse.ok = false OR paymentData.success = false",
    solutions: [
      "Verify payment method is correctly selected",
      "Check internet connection",
      "Try a different payment method",
      "Contact support if problem persists"
    ]
  },
  {
    code: "PAYMENT_AMOUNT_INVALID",
    title: "Invalid Payment Amount",
    description: "Payment amount is zero, negative, or invalid",
    type: "payment",
    userMessage: "There was an error placing your order. Please try again.",
    technicalDetails: "total <= 0 or total is NaN",
    solutions: [
      "Ensure items are in cart with valid prices",
      "Check total amount calculation is correct",
      "Remove and re-add items to cart",
      "Contact support if problem persists"
    ]
  },
  {
    code: "PAYMENT_EMAIL_MISSING",
    title: "Email Required for Payment",
    description: "Payment requires email but none is provided",
    type: "payment",
    userMessage: "There was an error placing your order. Please try again.",
    technicalDetails: "address.email && user?.email && defaultEmail are all missing",
    solutions: [
      "Provide your email address in checkout form",
      "Sign in to your account",
      "Contact support for payment issues"
    ]
  },

  // System Errors
  {
    code: "GENERIC_ORDER_ERROR",
    title: "Unexpected Order Error",
    description: "An unexpected error occurred during order placement",
    type: "system",
    userMessage: "There was an error placing your order. Please try again.",
    technicalDetails: "Catch block in handleSubmitOrder - unspecified error",
    solutions: [
      "Refresh the page",
      "Clear browser cache",
      "Try again in a few moments",
      "Contact support and reference this error"
    ]
  },
  {
    code: "SMS_NOTIFICATION_FAILED",
    title: "SMS Notification Failed (Non-blocking)",
    description: "Order placed successfully but SMS notification failed to send",
    type: "system",
    userMessage: "Order confirmed! (SMS notification may be delayed)",
    technicalDetails: "smsError caught in try-catch for Hubtel SMS",
    solutions: [
      "This is non-blocking - your order is confirmed",
      "Check if SMS arrives after a few minutes",
      "Contact support if SMS doesn't arrive"
    ]
  },
  {
    code: "CART_EMPTY",
    title: "Empty Cart",
    description: "User attempted checkout with an empty cart",
    type: "validation",
    userMessage: "Your cart is empty. Please add items before checking out.",
    technicalDetails: "items.length === 0 at checkout initialization",
    solutions: [
      "Add items to your cart",
      "Browse available products",
      "Continue shopping"
    ]
  },
  {
    code: "DELIVERY_TRACKING_FAILED",
    title: "Delivery Tracking Setup Failed (Non-blocking)",
    description: "Order placed but delivery tracking record was not created",
    type: "database",
    userMessage: "Order confirmed! (Tracking may be unavailable)",
    technicalDetails: "Error inserting into delivery_tracking table for delivery orders",
    solutions: [
      "This is non-blocking - your order is confirmed",
      "Order will still be processed and delivered",
      "Contact support for tracking issues"
    ]
  }
]

export default function CheckoutErrorsPage() {
  const errorsByType = {
    validation: CHECKOUT_ERRORS.filter(e => e.type === "validation"),
    promo: CHECKOUT_ERRORS.filter(e => e.type === "promo"),
    database: CHECKOUT_ERRORS.filter(e => e.type === "database"),
    payment: CHECKOUT_ERRORS.filter(e => e.type === "payment"),
    system: CHECKOUT_ERRORS.filter(e => e.type === "system"),
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "validation":
        return "border-yellow-200 bg-yellow-50 dark:bg-yellow-950 dark:border-yellow-800"
      case "promo":
        return "border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800"
      case "database":
        return "border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800"
      case "payment":
        return "border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800"
      case "system":
        return "border-emerald-200 bg-emerald-50 dark:bg-emerald-950 dark:border-emerald-800"
      default:
        return "border-gray-200 bg-gray-50"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "validation":
        return <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
      case "promo":
        return <AlertCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
      case "database":
        return <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
      case "payment":
        return <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
      case "system":
        return <AlertCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
      default:
        return <AlertCircle className="w-5 h-5" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Checkout Error Reference
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Complete list of all possible errors that can occur during the order and checkout process
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          {Object.entries(errorsByType).map(([type, errors]) => (
            <Card key={type} className="border-l-4">
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{errors.length}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">{type} Errors</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Errors by Category */}
        {Object.entries(errorsByType).map(([type, errors]) => (
          <div key={type} className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              {getTypeIcon(type)}
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                {type} Errors ({errors.length})
              </h2>
            </div>

            <div className="grid gap-4">
              {errors.map((error) => (
                <Card key={error.code} className={`border-l-4 ${getTypeColor(error.type)}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <code className="text-sm bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                            {error.code}
                          </code>
                          {error.title}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {error.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* User-Facing Message */}
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">
                        User Message
                      </h4>
                      <div className="bg-white dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-700">
                        <p className="text-sm text-gray-600 dark:text-gray-300 italic">
                          "{error.userMessage}"
                        </p>
                      </div>
                    </div>

                    {/* Technical Details */}
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">
                        Technical Details
                      </h4>
                      <div className="bg-gray-900 dark:bg-gray-950 p-3 rounded font-mono text-xs text-gray-100 overflow-x-auto">
                        {error.technicalDetails}
                      </div>
                    </div>

                    {/* Solutions */}
                    <div>
                      <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">
                        How to Fix
                      </h4>
                      <ul className="space-y-2">
                        {error.solutions.map((solution, idx) => (
                          <li key={idx} className="flex gap-3 text-sm">
                            <span className="text-green-600 dark:text-green-400 font-semibold flex-shrink-0">
                              {idx + 1}.
                            </span>
                            <span className="text-gray-700 dark:text-gray-300">{solution}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}

        {/* Error Handling Flow */}
        <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 mb-12">
          <CardHeader>
            <CardTitle>Error Handling Flow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              All errors are caught in the checkout process and displayed to users via toast notifications. Here's the flow:
            </p>
            <ol className="space-y-3 text-sm">
              <li className="flex gap-3">
                <span className="font-bold text-green-600 dark:text-green-400">1.</span>
                <span className="text-gray-700 dark:text-gray-300">User fills checkout form (Name, Phone, Address if delivery)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-green-600 dark:text-green-400">2.</span>
                <span className="text-gray-700 dark:text-gray-300">Frontend validation checks for required fields</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-green-600 dark:text-green-400">3.</span>
                <span className="text-gray-700 dark:text-gray-300">Order is created in database (with RLS checks)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-green-600 dark:text-green-400">4.</span>
                <span className="text-gray-700 dark:text-gray-300">Order items are inserted</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-green-600 dark:text-green-400">5.</span>
                <span className="text-gray-700 dark:text-gray-300">Payment is processed (or COD confirmed)</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-green-600 dark:text-green-400">6.</span>
                <span className="text-gray-700 dark:text-gray-300">Order confirmation displayed to user</span>
              </li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

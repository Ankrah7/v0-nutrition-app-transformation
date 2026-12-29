"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageCircle } from "lucide-react"

export function ChatbotAvatar() {
  const pathname = usePathname()

  if (
    pathname === "/" ||
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/onboarding") ||
    pathname?.startsWith("/ai-chat")
  ) {
    return null
  }

  return (
    <Link
      href="/ai-chat"
      title="Chat with the nutrition chatbot"
      aria-label="Open nutrition chatbot"
      className="fixed bottom-6 right-6 z-40 hidden h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:flex"
    >
      <MessageCircle className="h-5 w-5" />
    </Link>
  )
}

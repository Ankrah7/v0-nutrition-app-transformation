"use client"

// This component is now deprecated - chat is in the mobile nav bar
// Keeping for desktop only
import Link from "next/link"
import { MessageCircle, Sparkles } from "lucide-react"
import { useState } from "react"

export function ChatbotAvatar() {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <Link
      href="/ai-chat"
      className="hidden md:flex fixed bottom-6 right-6 z-40 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label="Open AI Chat Assistant"
    >
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-300 scale-125" />

      {/* Avatar button */}
      <div className="relative w-14 h-14 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 flex items-center justify-center group-hover:scale-110 transform overflow-hidden">
        {/* Animated sparkle background */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        
        {/* Icon container with animation */}
        <div className="relative flex items-center justify-center">
          <MessageCircle className="h-7 w-7 text-white transition-transform group-hover:scale-90" />
          <Sparkles className="absolute h-3 w-3 text-yellow-300 -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-all group-hover:animate-pulse" />
        </div>
      </div>

      {/* Tooltip */}
      <div
        className={`absolute bottom-full right-0 mb-3 px-4 py-2.5 bg-gray-900/95 backdrop-blur-sm text-white text-sm font-medium rounded-xl whitespace-nowrap transition-all duration-300 pointer-events-none shadow-xl ${
          isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-400" />
          Chat with AI Assistant
        </div>
        <div className="absolute top-full right-5 w-3 h-3 bg-gray-900/95 transform rotate-45 -translate-y-1.5" />
      </div>

      {/* Pulsing ring animation */}
      <div className="absolute inset-0 rounded-2xl border-2 border-emerald-400/50 animate-ping opacity-0 group-hover:opacity-30" />
    </Link>
  )
}

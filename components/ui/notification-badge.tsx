"use client"

import type { ReactNode } from "react"

interface NotificationBadgeProps {
  count: number
  children: ReactNode
  showZero?: boolean
  max?: number
}

export function NotificationBadge({ count, children, showZero = false, max = 99 }: NotificationBadgeProps) {
  const shouldShow = showZero ? count >= 0 : count > 0
  const displayCount = count > max ? `${max}+` : count

  return (
    <div className="relative inline-flex">
      {children}
      {shouldShow && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-red-500 rounded-full animate-in zoom-in-50">
          {displayCount}
        </span>
      )}
    </div>
  )
}

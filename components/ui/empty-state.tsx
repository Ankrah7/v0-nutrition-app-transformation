"use client"

import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
  onAction?: () => void
}

export function EmptyState({ icon, title, description, actionLabel, actionHref, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8 sm:py-12 px-4 text-center">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
        {icon}
      </div>
      <h3 className="font-semibold text-base sm:text-lg text-foreground mb-1">{title}</h3>
      <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mb-4">{description}</p>
      {actionLabel &&
        (actionHref ? (
          <Link href={actionHref}>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-xs sm:text-sm">{actionLabel}</Button>
          </Link>
        ) : (
          <Button onClick={onAction} className="bg-emerald-600 hover:bg-emerald-700 text-xs sm:text-sm">
            {actionLabel}
          </Button>
        ))}
    </div>
  )
}

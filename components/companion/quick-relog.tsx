"use client"

import Link from "next/link"
import { CheckCircle2, ChevronRight, Droplets, Minus, Plus, Wheat } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MacroPill } from "@/components/companion/macro-pill"
import { cn } from "@/lib/utils"
import type { DayMetrics } from "@/components/companion/types"

interface QuickRelogProps {
  metrics: DayMetrics
  onAdjustWater: (increment: boolean) => void
}

function percent(value: number, goal: number) {
  if (goal <= 0) return 0
  return Math.min(Math.round((value / goal) * 100), 100)
}

export function QuickRelog({ metrics, onAdjustWater }: QuickRelogProps) {
  const waterLeft = Math.max(metrics.waterGoal - metrics.waterGlasses, 0)
  const fiberLeft = Math.max(Math.round((metrics.fiberGoal - metrics.fiberGrams) * 10) / 10, 0)
  const dozenLeft = Math.max(metrics.dozenTotal - metrics.dozenCompleted, 0)

  const cards: Array<{
    key: string
    icon: typeof Droplets
    title: string
    tone: "neutral" | "brand" | "highlight"
    value: string
    label: string
    percent: number
    barClass: string
    helper: string
    href?: string
    linkLabel?: string
  }> = [
    {
      key: "hydration",
      icon: Droplets,
      title: "Hydration",
      tone: "brand" as const,
      value: `${metrics.waterGlasses}/${metrics.waterGoal}`,
      label: "glasses",
      percent: percent(metrics.waterGlasses, metrics.waterGoal),
      barClass: "[&>div]:bg-brand",
      helper: waterLeft === 0 ? "Goal reached" : `${waterLeft} ${waterLeft === 1 ? "glass" : "glasses"} to go`,
    },
    {
      key: "fiber",
      icon: Wheat,
      title: "Fiber",
      tone: "highlight" as const,
      value: `${Math.round(metrics.fiberGrams * 10) / 10}/${Math.round(metrics.fiberGoal)}`,
      label: "g",
      percent: percent(metrics.fiberGrams, metrics.fiberGoal),
      barClass: "[&>div]:bg-highlight",
      helper: fiberLeft === 0 ? "Goal reached" : `${fiberLeft}g to go`,
      href: "/fiber-tracker",
      linkLabel: "Log fiber",
    },
    {
      key: "dozen",
      icon: CheckCircle2,
      title: "Daily Dozen",
      tone: "neutral" as const,
      value: `${metrics.dozenCompleted}/${metrics.dozenTotal}`,
      label: "servings",
      percent: percent(metrics.dozenCompleted, metrics.dozenTotal),
      barClass: "[&>div]:bg-foreground",
      helper: dozenLeft === 0 ? "All servings in" : `${dozenLeft} servings left`,
      href: "/daily-dozen",
      linkLabel: "Open checklist",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      {cards.map((card) => (
        <div key={card.key} className="flex flex-col rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <card.icon
                className={cn("h-4 w-4", card.tone === "brand" && "text-brand", card.tone === "highlight" && "text-highlight")}
                aria-hidden="true"
              />
              {card.title}
            </span>
            <MacroPill label={card.label} value={card.value} tone={card.tone} />
          </div>

          <div
            role="progressbar"
            aria-label={`${card.title} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={card.percent}
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div className={cn("h-full rounded-full bg-primary transition-all", card.barClass)} style={{ width: `${card.percent}%` }} />
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">{card.helper}</p>
            {card.key === "hydration" ? (
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Remove a glass of water"
                  className="h-8 w-8 rounded-full bg-transparent"
                  onClick={() => onAdjustWater(false)}
                  disabled={metrics.waterGlasses <= 0}
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  aria-label="Log a glass of water"
                  className="h-8 rounded-full px-3"
                  onClick={() => onAdjustWater(true)}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log
                </Button>
              </div>
            ) : (
              <Button asChild variant="ghost" size="sm" className="h-8 rounded-full px-2.5 text-brand">
                <Link href={card.href ?? "/"}>
                  {card.linkLabel}
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

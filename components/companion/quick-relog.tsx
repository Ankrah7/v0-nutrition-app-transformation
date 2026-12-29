"use client"

import Link from "next/link"
import { CheckCircle2, ChevronRight, Droplets, Minus, Plus, Wheat, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { DayMetrics } from "@/components/companion/types"

interface QuickRelogProps {
  metrics: DayMetrics
  onAdjustWater: (increment: boolean) => void
}

interface LogRow {
  key: string
  icon: LucideIcon
  iconClass: string
  label: string
  value: string
  percent: number
  barClass: string
  href?: string
  actionLabel?: string
}

function percent(value: number, goal: number) {
  if (goal <= 0) return 0
  return Math.min(Math.round((value / goal) * 100), 100)
}

export function QuickRelog({ metrics, onAdjustWater }: QuickRelogProps) {
  const rows: LogRow[] = [
    {
      key: "hydration",
      icon: Droplets,
      iconClass: "text-brand",
      label: "Water",
      value: `${metrics.waterGlasses}/${metrics.waterGoal}`,
      percent: percent(metrics.waterGlasses, metrics.waterGoal),
      barClass: "bg-brand",
    },
    {
      key: "fiber",
      icon: Wheat,
      iconClass: "text-highlight",
      label: "Fiber",
      value: `${Math.round(metrics.fiberGrams * 10) / 10}/${Math.round(metrics.fiberGoal)}g`,
      percent: percent(metrics.fiberGrams, metrics.fiberGoal),
      barClass: "bg-highlight",
      href: "/fiber-tracker",
      actionLabel: "Log",
    },
    {
      key: "dozen",
      icon: CheckCircle2,
      iconClass: "text-foreground",
      label: "Daily Dozen",
      value: `${metrics.dozenCompleted}/${metrics.dozenTotal}`,
      percent: percent(metrics.dozenCompleted, metrics.dozenTotal),
      barClass: "bg-foreground",
      href: "/daily-dozen",
      actionLabel: "Open",
    },
  ]

  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {rows.map((row) => (
        <div key={row.key} className="flex items-center gap-3 px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">
            <row.icon className={cn("h-4 w-4", row.iconClass)} aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-foreground">{row.label}</span>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{row.value}</span>
            </div>
            <div
              role="progressbar"
              aria-label={`${row.label} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={row.percent}
              className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted"
            >
              <div className={cn("h-full rounded-full", row.barClass)} style={{ width: `${row.percent}%` }} />
            </div>
          </div>

          {row.key === "hydration" ? (
            <div className="flex shrink-0 items-center gap-1">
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
                size="icon"
                aria-label="Log a glass of water"
                className="h-8 w-8 rounded-full"
                onClick={() => onAdjustWater(true)}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <Button asChild variant="ghost" size="sm" className="h-8 shrink-0 rounded-full px-2.5 text-brand">
              <Link href={row.href ?? "/"}>
                {row.actionLabel}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      ))}
    </div>
  )
}

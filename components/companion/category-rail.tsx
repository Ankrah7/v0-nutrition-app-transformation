"use client"

import { cn } from "@/lib/utils"
import type { FilterOption } from "@/components/companion/types"

interface CategoryRailProps {
  mealOptions: FilterOption[]
  dietOptions: FilterOption[]
  meal: string
  diet: string
  onMealChange: (value: string) => void
  onDietChange: (value: string) => void
  className?: string
}

const basePill =
  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

export function CategoryRail({
  mealOptions,
  dietOptions,
  meal,
  diet,
  onMealChange,
  onDietChange,
  className,
}: CategoryRailProps) {
  return (
    <div
      className={cn(
        "sticky top-16 z-30 -mx-4 mb-6 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:top-20 lg:-mx-8 lg:px-8",
        className,
      )}
    >
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
        <div role="group" aria-label="Filter by meal type" className="flex shrink-0 items-center gap-2">
          <span className="sr-only">Meal type</span>
          {mealOptions.map((option) => {
            const active = meal === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onMealChange(option.value)}
                className={cn(
                  basePill,
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:border-foreground/30",
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-border" />

        <div role="group" aria-label="Filter by dietary tag" className="flex shrink-0 items-center gap-2">
          <span className="sr-only">Dietary tag</span>
          {dietOptions.map((option) => {
            const active = diet === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onDietChange(option.value)}
                className={cn(
                  basePill,
                  active
                    ? "border-highlight bg-highlight text-highlight-foreground"
                    : "border-border bg-card text-foreground hover:border-highlight/60",
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

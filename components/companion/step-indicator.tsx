import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface StepIndicatorProps {
  steps: string[]
  current: number
  label: string
  className?: string
}

export function StepIndicator({ steps, current, label, className }: StepIndicatorProps) {
  return (
    <ol aria-label={label} className={cn("flex w-full items-center gap-2", className)}>
      {steps.map((step, index) => {
        const isComplete = index < current
        const isCurrent = index === current
        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className={cn("flex min-w-0 items-center gap-2", index === steps.length - 1 ? "shrink-0" : "flex-1")}
          >
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                isComplete && "border-highlight bg-highlight text-highlight-foreground",
                isCurrent && "border-primary bg-primary text-primary-foreground",
                !isComplete && !isCurrent && "border-border bg-card text-muted-foreground",
              )}
            >
              {isComplete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={cn(
                "truncate text-xs font-medium",
                isCurrent ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn("h-px min-w-3 flex-1", isComplete ? "bg-highlight" : "bg-border")}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

import { cn } from "@/lib/utils"

type MacroTone = "neutral" | "brand" | "highlight"

const dotClass: Record<MacroTone, string> = {
  neutral: "bg-foreground/40",
  brand: "bg-brand",
  highlight: "bg-highlight",
}

interface MacroPillProps {
  label: string
  value: string
  tone?: MacroTone
  className?: string
}

export function MacroPill({ label, value, tone = "neutral", className }: MacroPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs leading-5 text-foreground",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClass[tone])} />
      <span className="font-semibold tabular-nums">{value}</span>
      <span className="text-muted-foreground">{label}</span>
    </span>
  )
}

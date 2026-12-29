import { Card, CardContent } from "@/components/ui/card"
import type { ReactNode } from "react"

interface StatCardProps {
  icon: ReactNode
  label: string
  value: string | number
  trend?: {
    value: number
    isPositive: boolean
  }
  color?: "emerald" | "orange" | "blue" | "red" | "purple"
}

const colorClasses = {
  emerald: {
    bg: "bg-emerald-100 dark:bg-emerald-900",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  orange: {
    bg: "bg-orange-100 dark:bg-orange-900",
    text: "text-orange-600 dark:text-orange-400",
  },
  blue: {
    bg: "bg-green-100 dark:bg-green-900",
    text: "text-green-600 dark:text-green-400",
  },
  red: {
    bg: "bg-red-100 dark:bg-red-900",
    text: "text-red-600 dark:text-red-400",
  },
  purple: {
    bg: "bg-emerald-100 dark:bg-emerald-900",
    text: "text-emerald-600 dark:text-emerald-400",
  },
}

export function StatCard({ icon, label, value, trend, color = "emerald" }: StatCardProps) {
  const colors = colorClasses[color]

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 sm:p-3 rounded-xl ${colors.bg}`}>
            <div className={colors.text}>{icon}</div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm text-muted-foreground truncate">{label}</p>
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl lg:text-2xl font-bold">{value}</span>
              {trend && (
                <span
                  className={`text-[10px] sm:text-xs font-medium ${trend.isPositive ? "text-emerald-600" : "text-red-600"}`}
                >
                  {trend.isPositive ? "+" : "-"}
                  {Math.abs(trend.value)}%
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

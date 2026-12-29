import Link from "next/link"
import Image from "next/image"
import { Clock } from "lucide-react"
import { formatMacro, type MealSummary } from "@/components/companion/types"

interface MealCardProps {
  meal: MealSummary
  priority?: boolean
}

export function MealCard({ meal, priority = false }: MealCardProps) {
  const calories = formatMacro(meal.calories, " kcal")
  const fiber = formatMacro(meal.fiber_g, "g", 1)
  const protein = formatMacro(meal.protein_g, "g", 1)
  const prepTime = meal.prep_time_minutes ? `${meal.prep_time_minutes} min` : null

  return (
    <Link
      href="/recipes"
      aria-label={`${meal.name} — open in recipes`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow hover:shadow-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {meal.image_url ? (
          <Image
            src={meal.image_url}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {meal.category}
          </div>
        )}

        <span className="absolute left-2 top-2 rounded-full bg-background/95 px-2.5 py-0.5 text-xs font-medium capitalize text-foreground shadow-sm backdrop-blur">
          {meal.category}
        </span>

        {(calories || fiber) && (
          <div className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-2 rounded-full bg-background/95 px-3 py-1 text-xs shadow-sm backdrop-blur">
            {calories && <span className="font-semibold text-foreground tabular-nums">{calories}</span>}
            {calories && fiber && <span aria-hidden="true" className="h-3 w-px bg-border" />}
            {fiber && (
              <span className="inline-flex items-center gap-1 font-semibold text-foreground tabular-nums">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-highlight" />
                {fiber} fiber
              </span>
            )}
            {protein && (
              <>
                <span aria-hidden="true" className="hidden h-3 w-px bg-border sm:block" />
                <span className="hidden items-center gap-1 font-semibold text-foreground tabular-nums sm:inline-flex">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
                  {protein}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground sm:text-base">
          {meal.name}
        </h3>
        {prepTime && (
          <p className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {prepTime} · per serving
          </p>
        )}
      </div>
    </Link>
  )
}

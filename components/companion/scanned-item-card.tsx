"use client"

import { MacroPill } from "@/components/companion/macro-pill"
import { formatMacro, type ProductSummary } from "@/components/companion/types"

interface ScannedItemCardProps {
  product: ProductSummary
  onSelect: (product: ProductSummary) => void
}

export function ScannedItemCard({ product, onSelect }: ScannedItemCardProps) {
  const calories = formatMacro(product.calories, "")
  const fiber = formatMacro(product.fiber_g, "g", 1)
  const protein = formatMacro(product.protein_g, "g", 1)

  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-left shadow-sm transition-shadow hover:shadow-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="flex w-full items-end justify-between gap-2 bg-secondary px-4 pb-3 pt-6">
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold uppercase tracking-wide text-primary">
            {product.brand || product.category || "Packaged"}
          </span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            {product.serving_size || product.category || "per serving"}
          </span>
        </span>
        {product.health_rating && (
          <span className="shrink-0 rounded-full bg-highlight px-2.5 py-0.5 text-xs font-semibold capitalize text-highlight-foreground">
            {product.health_rating}
          </span>
        )}
      </span>

      <span className="flex flex-1 flex-col gap-2 p-4">
        <span className="line-clamp-2 text-sm font-semibold leading-snug text-foreground sm:text-base">
          {product.name}
        </span>
        <span className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {calories && <MacroPill label="kcal" value={calories} />}
          {protein && <MacroPill label="protein" value={protein} tone="brand" />}
          {fiber && <MacroPill label="fiber" value={fiber} tone="highlight" />}
        </span>
      </span>
    </button>
  )
}

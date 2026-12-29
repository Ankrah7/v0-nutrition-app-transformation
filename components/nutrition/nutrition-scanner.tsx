"use client"

import { useMemo, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ExternalLink, Scan, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MacroPill } from "@/components/companion/macro-pill"
import { StepIndicator } from "@/components/companion/step-indicator"
import { createClient } from "@/lib/supabase/client"
import { PRODUCT_SELECT, formatMacro, type ProductSummary } from "@/components/companion/types"

interface NutritionScannerProps {
  products: ProductSummary[]
  initialProduct?: ProductSummary | null
  enabled: boolean
  isSignedIn: boolean
}

const STEPS = ["Scan", "Review", "Log"]

// Reference intakes used for %DV, matching the nutrition-goals defaults.
const DAILY_REFERENCE = {
  protein: 50,
  fiber: 30,
  sugars: 50,
  sodium: 2300,
}

function sanitizeSearch(value: string) {
  return value.replace(/[^a-zA-Z0-9\s-]/g, "").trim()
}

function percentOfDaily(value: number | null, reference: number) {
  if (value == null || reference <= 0) return 0
  return Math.round((value / reference) * 100)
}

export function NutritionScanner({ products, initialProduct = null, enabled, isSignedIn }: NutritionScannerProps) {
  const supabase = useMemo(() => createClient(), [])
  const [stage, setStage] = useState(initialProduct ? 1 : 0)
  const [selected, setSelected] = useState<ProductSummary | null>(initialProduct)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<ProductSummary[] | null>(null)
  const [searching, setSearching] = useState(false)

  const selectProduct = (product: ProductSummary) => {
    setSelected(product)
    setStage(1)
  }

  const resetScan = () => {
    setSelected(null)
    setResults(null)
    setQuery("")
    setStage(0)
  }

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const term = sanitizeSearch(query)
    if (!term) {
      setResults(null)
      return
    }
    setSearching(true)
    try {
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .or(`name.ilike.%${term}%,brand.ilike.%${term}%,category.ilike.%${term}%`)
        .limit(12)
      if (error) throw error
      setResults((data as ProductSummary[]) ?? [])
    } catch (error) {
      console.error("[v0] Product search failed:", error)
      setResults([])
    } finally {
      setSearching(false)
    }
  }

  const cameraNotice = !enabled ? (
    <p className="flex items-start gap-2 rounded-2xl bg-secondary px-3 py-2 text-xs leading-relaxed text-secondary-foreground">
      <Scan className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Camera label scanning isn&apos;t switched on yet — product lookup works now.
    </p>
  ) : null

  if (stage === 1 && selected) {
    const rows = [
      { label: "Fiber", value: selected.fiber_g, unit: "g", reference: DAILY_REFERENCE.fiber, bar: "bg-highlight" },
      { label: "Protein", value: selected.protein_g, unit: "g", reference: DAILY_REFERENCE.protein, bar: "bg-brand" },
      {
        label: "Added sugars",
        value: selected.added_sugar_g ?? selected.sugar_g,
        unit: "g",
        reference: DAILY_REFERENCE.sugars,
        bar: "bg-foreground/70",
      },
      {
        label: "Sodium",
        value: selected.sodium_mg,
        unit: "mg",
        reference: DAILY_REFERENCE.sodium,
        bar: "bg-foreground/70",
      },
    ].filter((row) => row.value != null)

    const macros = [
      { label: "kcal", value: formatMacro(selected.calories, ""), tone: "neutral" as const },
      { label: "protein", value: formatMacro(selected.protein_g, "g", 1), tone: "brand" as const },
      { label: "carbs", value: formatMacro(selected.carbs_g, "g", 1), tone: "neutral" as const },
      { label: "fat", value: formatMacro(selected.fat_g, "g", 1), tone: "neutral" as const },
      { label: "fiber", value: formatMacro(selected.fiber_g, "g", 1), tone: "highlight" as const },
    ].filter((macro) => macro.value)

    return (
      <div className="space-y-4">
        <StepIndicator steps={STEPS} current={1} label="Scan progress" />
        {cameraNotice}

        <Button variant="ghost" size="sm" onClick={resetScan} className="-ml-2 rounded-full">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Scan another
        </Button>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            {selected.brand || selected.category || "Packaged food"}
          </p>
          <h3 className="mt-1 text-lg font-semibold leading-snug text-foreground">{selected.name}</h3>
          <p className="text-sm text-muted-foreground">
            {selected.serving_size ? `Per ${selected.serving_size}` : "Per serving"}
          </p>

          {macros.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {macros.map((macro) => (
                <MacroPill key={macro.label} label={macro.label} value={macro.value as string} tone={macro.tone} />
              ))}
            </div>
          )}

          {rows.length > 0 && (
            <div className="mt-5 space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Share of daily reference per serving</p>
              {rows.map((row) => {
                const pct = percentOfDaily(row.value, row.reference)
                return (
                  <div key={row.label}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium text-foreground">{row.label}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {formatMacro(row.value, row.unit, 1)} · {pct}% DV
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${row.bar}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Button className="h-11 w-full rounded-xl" onClick={() => setStage(2)}>
            Continue to log
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button asChild variant="outline" className="h-11 w-full rounded-xl">
            <Link href="/nutrition-scanner">
              Open full scanner
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  if (stage === 2 && selected) {
    return (
      <div className="space-y-4">
        <StepIndicator steps={STEPS} current={2} label="Scan progress" />

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Ready to log</p>
          <h3 className="mt-1 text-lg font-semibold leading-snug text-foreground">{selected.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Finish in your tracker so you confirm the serving size and nothing gets saved twice.
          </p>
        </div>

        <div className="space-y-2">
          {isSignedIn ? (
            <Button asChild className="h-11 w-full rounded-xl">
              <Link href="/fiber-tracker">Log in fiber tracker</Link>
            </Button>
          ) : (
            <Button asChild className="h-11 w-full rounded-xl">
              <Link href="/auth/signup">Create a free account to log</Link>
            </Button>
          )}
          <Button asChild variant="outline" className="h-11 w-full rounded-xl">
            <Link href="/nutrition-scanner">Log with full scanner</Link>
          </Button>
          <Button variant="ghost" onClick={resetScan} className="h-11 w-full rounded-xl">
            Scan another item
          </Button>
        </div>
      </div>
    )
  }

  const list = results ?? products

  return (
    <div className="space-y-4">
      <StepIndicator steps={STEPS} current={0} label="Scan progress" />
      {cameraNotice}

      <form onSubmit={handleSearch} role="search" className="space-y-2">
        <label htmlFor="scanner-product-search" className="text-sm font-medium text-foreground">
          Search packaged foods
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="scanner-product-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. oats, bread, beans"
              autoComplete="off"
              className="h-11 rounded-xl pl-9"
            />
          </div>
          <Button type="submit" className="h-11 rounded-xl px-4" disabled={searching}>
            {searching ? "Searching…" : "Search"}
          </Button>
        </div>
      </form>

      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          {results === null
            ? "Recently added products"
            : results.length === 0
              ? `No products match “${query.trim()}”`
              : `${results.length} ${results.length === 1 ? "result" : "results"}`}
        </p>

        {list.length > 0 ? (
          <ul className="space-y-2">
            {list.map((product) => (
              <li key={product.id}>
                <button
                  type="button"
                  onClick={() => selectProduct(product)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">{product.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {[product.brand, product.serving_size].filter(Boolean).join(" · ") || product.category || "Per serving"}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">
                    {product.calories != null ? `${product.calories} kcal` : "—"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            Try a shorter term, or open the full scanner to add a product.
          </p>
        )}
      </div>

      <Button asChild variant="outline" className="h-11 w-full rounded-xl">
        <Link href="/nutrition-scanner">
          Open full scanner
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Button>
    </div>
  )
}

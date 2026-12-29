"use client"

import type { FormEvent } from "react"
import Link from "next/link"
import { MessageCircle, Search, ShoppingBag, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { DailyTargets } from "@/components/companion/types"

interface CompanionHeroProps {
  isSignedIn: boolean
  displayName: string | null
  targets: DailyTargets
  query: string
  onQueryChange: (value: string) => void
  onSubmitSearch: () => void
  resultCount: number | null
  onOpenChat: () => void
}

export function CompanionHero({
  isSignedIn,
  displayName,
  targets,
  query,
  onQueryChange,
  onSubmitSearch,
  resultCount,
  onOpenChat,
}: CompanionHeroProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmitSearch()
  }

  return (
    <section className="mb-5 rounded-3xl border border-border bg-secondary/60 p-5 sm:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">
            {isSignedIn
              ? `Welcome back${displayName ? `, ${displayName}` : ""}`
              : "Plant-based nutrition companion"}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl">
            {isSignedIn ? "What are you eating today?" : "Everything you need, to eat well."}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">
            {isSignedIn
              ? "Find a meal, scan a label, or re-log your usuals — fiber, water and the Daily Dozen update as you go."
              : "Search plant-based meals, scan packaged foods, and track fiber, water and the Daily Dozen in one place."}
          </p>
        </div>

        <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground sm:text-sm">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-highlight" />
          {isSignedIn ? (
            <span>
              Today&apos;s target · {targets.calories.toLocaleString()} kcal · {targets.protein}g protein ·{" "}
              {targets.fiber}g fiber
            </span>
          ) : (
            <span>Free account · personal targets in under a minute</span>
          )}
        </div>
      </div>

      <form
        role="search"
        onSubmit={handleSubmit}
        className="mt-5 flex items-center gap-2 rounded-2xl border border-border bg-background p-2 shadow-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
      >
        <Search className="ml-2 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <label htmlFor="companion-search" className="sr-only">
          Search meals and packaged foods
        </label>
        <input
          id="companion-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search meals, recipes or packaged foods"
          autoComplete="off"
          className="h-10 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Clear search"
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <Button type="submit" className="h-10 shrink-0 rounded-xl px-4 sm:px-6">
          Search
        </Button>
      </form>

      {resultCount !== null && (
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {resultCount === 0
            ? `No matches for “${query.trim()}”`
            : `${resultCount} ${resultCount === 1 ? "match" : "matches"} for “${query.trim()}”`}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {isSignedIn ? (
          <>
            <Button asChild variant="outline" className="rounded-full bg-background">
              <Link href="/vitavege-kitchen">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Order food
              </Link>
            </Button>
            <Button variant="outline" onClick={onOpenChat} className="rounded-full bg-background">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Ask the assistant
            </Button>
          </>
        ) : (
          <>
            <Button asChild className="rounded-full">
              <Link href="/auth/signup">Create your free account</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full bg-background">
              <Link href="/vitavege-kitchen">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Order food
              </Link>
            </Button>
          </>
        )}
      </div>
    </section>
  )
}

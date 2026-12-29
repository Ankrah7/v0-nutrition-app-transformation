"use client"

import type { FormEvent } from "react"
import Link from "next/link"
import { MessageCircle, Scan, Search, ShoppingBag, X } from "lucide-react"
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
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-8 text-center sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <span className="inline-flex items-center rounded-full border border-primary-foreground/15 bg-primary-foreground/10 px-3.5 py-1.5 text-sm font-semibold">
          {isSignedIn
            ? `Welcome back${displayName ? `, ${displayName}` : ""}`
            : "Plant-powered nutrition, made practical"}
        </span>
        <h1 className="mt-4 max-w-4xl text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {isSignedIn ? "What are you eating today?" : "Everything you need, to eat well."}
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-pretty text-primary-foreground/80 sm:text-lg">
          {isSignedIn
            ? "Find a meal, scan a label, or re-log your usuals — fiber, water and the Daily Dozen update as you go."
            : "Search plant-based meals, scan packaged foods, and track fiber, water and the Daily Dozen in one place."}
        </p>

        <form
          role="search"
          onSubmit={handleSubmit}
          className="mt-5 flex w-full max-w-3xl items-center gap-1.5 rounded-full border border-border bg-background p-1.5 shadow-large focus-within:ring-4 focus-within:ring-primary-foreground/15"
        >
          <Search className="ml-3 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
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
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
          <Button type="submit" className="h-11 shrink-0 rounded-full bg-foreground px-5 text-background hover:bg-foreground/85 sm:px-7">
            Search
          </Button>
        </form>

        {resultCount !== null && (
          <p role="status" className="mt-2 text-sm text-primary-foreground/90">
            {resultCount === 0
              ? `No matches for “${query.trim()}”`
              : `${resultCount} ${resultCount === 1 ? "match" : "matches"} for “${query.trim()}”`}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center rounded-full bg-background px-4 py-2 text-sm font-semibold text-foreground">
            <span aria-hidden="true" className="mr-2 size-2 rounded-full bg-primary" />
            {isSignedIn ? (
              <span>
                Today&apos;s target · {targets.calories.toLocaleString()} kcal · {targets.protein}g protein · {targets.fiber}g fiber
              </span>
            ) : (
              <span>Free account · personal targets in under a minute</span>
            )}
          </span>
          {isSignedIn ? (
            <>
              <Button asChild variant="outline" className="rounded-full border-transparent bg-background text-foreground hover:bg-background/90">
                <Link href="/nutrition-scanner">
                  <Scan className="size-4" aria-hidden="true" />
                  Scan a label
                </Link>
              </Button>
              <Button variant="outline" onClick={onOpenChat} className="rounded-full border-transparent bg-background text-foreground hover:bg-background/90">
                <MessageCircle className="size-4" aria-hidden="true" />
                Ask the chatbot
              </Button>
              <Button asChild variant="outline" className="rounded-full border-transparent bg-background text-foreground hover:bg-background/90">
                <Link href="/vitavege-kitchen">
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  Order food
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild className="rounded-full bg-foreground text-background hover:bg-foreground/85">
                <Link href="/auth/signup">Create your free account</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full border-transparent bg-background text-foreground hover:bg-background/90">
                <Link href="/nutrition-scanner">
                  <Scan className="size-4" aria-hidden="true" />
                  Scan a label
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full border-transparent bg-background text-foreground hover:bg-background/90">
                <Link href="/vitavege-kitchen">
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  Order food
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

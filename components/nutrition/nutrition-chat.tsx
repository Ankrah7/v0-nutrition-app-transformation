"use client"

import Link from "next/link"
import { ArrowRight, Bot, Droplets, ExternalLink, Leaf } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MacroPill } from "@/components/companion/macro-pill"
import type { DayMetrics } from "@/components/companion/types"

interface NutritionChatProps {
  isSignedIn: boolean
  displayName: string | null
  metrics: DayMetrics
  onLogWater: () => void
}

interface Suggestion {
  id: string
  title: string
  detail: string
  actionLabel: string
  href?: string
  onAction?: () => void
}

const AI_ASSISTANTS = [
  {
    name: "Medscape AI",
    description: "Medical information and healthcare insights",
    url: "https://www.medscape.com/ai-search",
  },
  {
    name: "Moremi AI",
    description: "AI medical assistant for health questions",
    url: "https://moremi.ai/",
  },
]

export function NutritionChat({ isSignedIn, displayName, metrics, onLogWater }: NutritionChatProps) {
  const suggestions: Suggestion[] = []

  if (!isSignedIn) {
    suggestions.push({
      id: "signup",
      title: "Get personal targets",
      detail: "Create a free account to track fiber, water and the Daily Dozen against your own goals.",
      actionLabel: "Create account",
      href: "/auth/signup",
    })
  }

  const fiberGap = Math.max(Math.round((metrics.fiberGoal - metrics.fiberGrams) * 10) / 10, 0)
  if (isSignedIn && fiberGap > 0) {
    suggestions.push({
      id: "fiber",
      title: `${fiberGap}g left to hit your fiber goal`,
      detail: "Pick a high-fiber meal from the grid to close the gap.",
      actionLabel: "Browse meals",
      href: "/recipes",
    })
  }

  const waterGap = Math.max(metrics.waterGoal - metrics.waterGlasses, 0)
  if (isSignedIn && waterGap > 0) {
    suggestions.push({
      id: "water",
      title: `${waterGap} ${waterGap === 1 ? "glass" : "glasses"} of water to go`,
      detail: "Log it now and today's hydration updates everywhere.",
      actionLabel: "Log a glass",
      onAction: onLogWater,
    })
  }

  const dozenGap = Math.max(metrics.dozenTotal - metrics.dozenCompleted, 0)
  if (isSignedIn && dozenGap > 0) {
    suggestions.push({
      id: "dozen",
      title: `${dozenGap} Daily Dozen servings left`,
      detail: "Check off what you've already eaten today.",
      actionLabel: "Open checklist",
      href: "/daily-dozen",
    })
  }

  if (isSignedIn) {
    suggestions.push({
      id: "trend",
      title: "See your fiber trend",
      detail: "Look at the last seven days before you plan tomorrow.",
      actionLabel: "Open tracker",
      href: "/fiber-tracker",
    })
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-secondary/60 p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background text-primary">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {displayName ? `Here's your day, ${displayName}` : "Here's your day"}
            </p>
            <p className="text-xs text-muted-foreground">Answers use the targets and logs already on your account.</p>
          </div>
        </div>

        {isSignedIn && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <MacroPill
              label="fiber"
              value={`${Math.round(metrics.fiberGrams * 10) / 10}/${Math.round(metrics.fiberGoal)}g`}
              tone="highlight"
            />
            <MacroPill label="water" value={`${metrics.waterGlasses}/${metrics.waterGoal}`} tone="brand" />
            <MacroPill label="dozen" value={`${metrics.dozenCompleted}/${metrics.dozenTotal}`} />
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-foreground">Suggested next steps</h3>
        <ul className="space-y-2">
          {suggestions.map((suggestion) => (
            <li key={suggestion.id} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">{suggestion.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{suggestion.detail}</p>
              <div className="mt-3">
                {suggestion.href ? (
                  <Button asChild size="sm" variant="outline" className="rounded-full bg-transparent">
                    <Link href={suggestion.href}>
                      {suggestion.actionLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                ) : (
                  <Button size="sm" onClick={suggestion.onAction} className="rounded-full">
                    <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                    {suggestion.actionLabel}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-foreground">Open an AI assistant</h3>
        <ul className="space-y-2">
          {AI_ASSISTANTS.map((assistant) => (
            <li key={assistant.name}>
              <a
                href={assistant.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">{assistant.name}</span>
                  <span className="block text-xs text-muted-foreground">{assistant.description}</span>
                </span>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-start gap-2 rounded-2xl bg-muted p-4">
        <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-highlight" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Guidance is educational and not medical advice. Talk to a qualified clinician about your own care.
        </p>
      </div>
    </div>
  )
}

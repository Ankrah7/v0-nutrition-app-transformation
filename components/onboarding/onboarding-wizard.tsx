"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import {
  ALLERGENS,
  BODY_ORGANS,
  DEFAULT_DAYS_COUNT,
  DEFAULT_MEALS_PER_DAY,
  DIET_TYPES,
  HEALTH_GOALS,
  MEALS,
} from "@/lib/preferences-options"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HeartPulse,
  Leaf,
  Loader2,
  Plus,
  ShieldAlert,
  Sparkles,
  Target,
  X,
} from "lucide-react"

interface OnboardingUser {
  id: string
  email: string | null
  displayName: string | null
}

interface OnboardingWizardProps {
  user: OnboardingUser
  initialBodyOrgans?: string[]
}

const STEPS = [
  { id: "plate", label: "Your plate", icon: Leaf },
  { id: "allergens", label: "Allergens", icon: ShieldAlert },
  { id: "goals", label: "Health goals", icon: Target },
  { id: "focus", label: "Body focus", icon: HeartPulse },
] as const

function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function OnboardingWizard({ user, initialBodyOrgans = [] }: OnboardingWizardProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [dietType, setDietType] = useState<string>("all")
  const [mealsPerDay, setMealsPerDay] = useState<string[]>([...DEFAULT_MEALS_PER_DAY])
  const [allergens, setAllergens] = useState<string[]>([])
  const [customAllergen, setCustomAllergen] = useState("")
  const [healthGoals, setHealthGoals] = useState<string[]>([])
  const [bodyOrgans, setBodyOrgans] = useState<string[]>(initialBodyOrgans)
  const [saving, setSaving] = useState(false)

  const customAllergens = allergens.filter(
    (item) => !ALLERGENS.some((defaultAllergen) => defaultAllergen.toLowerCase() === item.toLowerCase()),
  )

  const needsMealSelection = mealsPerDay.length === 0
  const canContinue = !needsMealSelection

  const addCustomAllergen = () => {
    const value = customAllergen.trim()
    if (!value) return

    if (allergens.some((item) => item.toLowerCase() === value.toLowerCase())) {
      toast({ title: "Already added", description: "That allergen is already in your list.", variant: "destructive" })
      return
    }

    setAllergens((prev) => [...prev, value])
    setCustomAllergen("")
  }

  const handleFinish = async () => {
    if (saving) return
    setSaving(true)

    try {
      const supabase = createClient()

      const { error: preferencesError } = await supabase.from("user_preferences").upsert(
        {
          user_id: user.id,
          days_count: DEFAULT_DAYS_COUNT,
          meals_per_day: mealsPerDay.length > 0 ? mealsPerDay : [...DEFAULT_MEALS_PER_DAY],
          allergens,
          dietary_preference: dietType,
          vegetarian_type: null,
          health_goals: healthGoals,
        },
        { onConflict: "user_id" },
      )

      if (preferencesError) throw preferencesError

      const { data: profile, error: profileLookupError } = await supabase
        .from("user_profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle()

      if (profileLookupError) throw profileLookupError

      if (profile) {
        const { error: profileError } = await supabase
          .from("user_profiles")
          .update({ body_organs: bodyOrgans })
          .eq("id", user.id)

        if (profileError) throw profileError
      } else {
        const username = user.email?.split("@")[0] || `user_${user.id.substring(0, 8)}`
        const { error: profileError } = await supabase
          .from("user_profiles")
          .insert({ id: user.id, username, body_organs: bodyOrgans })

        if (profileError) throw profileError
      }

      toast({
        title: "You're personalized",
        description: "Your recipes and recommendations now match your preferences.",
      })
      router.replace("/dashboard")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error saving onboarding preferences:", error)
      toast({
        title: "Couldn't save your preferences",
        description: "Please try again in a moment.",
        variant: "destructive",
      })
      setSaving(false)
    }
  }

  const skipOnboarding = () => {
    if (saving) return
    // Saving the current (default) selection marks onboarding complete without blocking the user.
    void handleFinish()
  }

  const selectedDietLabel = DIET_TYPES.find((diet) => diet.value === dietType)?.label ?? "All (No Restrictions)"

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-background to-background dark:from-emerald-950/60 dark:to-background">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 pb-24 sm:py-10 md:pb-14">
        <header className="mb-6 flex items-center justify-between gap-3 sm:mb-10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-emerald-900 dark:text-emerald-100">VitaVege</p>
              <p className="text-xs text-muted-foreground">Personalization</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={skipOnboarding}
            disabled={saving}
            title="You can finish personalization later from Account → Preferences"
            className="text-muted-foreground hover:text-foreground"
          >
            Skip for now
          </Button>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr] lg:gap-10">
          <aside>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              Welcome{user.displayName ? `, ${user.displayName}` : ""}
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-tight text-emerald-950 text-balance dark:text-emerald-50 sm:text-3xl">
              Build your personal nutrition profile
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground text-pretty">
              A few quick choices and we&apos;ll shape your recipes, meal plans, and recommendations around you. You
              can update everything later in Account &rarr; Preferences.
            </p>

            <div
              className="mt-6 lg:hidden"
              role="progressbar"
              aria-label="Setup progress"
              aria-valuemin={1}
              aria-valuemax={STEPS.length}
              aria-valuenow={currentStep + 1}
              aria-valuetext={`Step ${currentStep + 1} of ${STEPS.length}: ${STEPS[currentStep].label}`}
            >
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>
                  Step {currentStep + 1} of {STEPS.length}
                </span>
                <span>{STEPS[currentStep].label}</span>
              </div>
              <div className="mt-2 flex gap-1.5" aria-hidden="true">
                {STEPS.map((step, index) => (
                  <span
                    key={step.id}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-colors",
                      index <= currentStep ? "bg-emerald-600" : "bg-emerald-100 dark:bg-emerald-900",
                    )}
                  />
                ))}
              </div>
            </div>

            <nav aria-label="Personalization steps" className="mt-8 hidden lg:block">
              <ol className="space-y-1">
                {STEPS.map((step, index) => {
                  const isDone = index < currentStep
                  const isActive = index === currentStep
                  const StepIcon = step.icon
                  const stepContent = (
                    <>
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isDone && "border-emerald-600 bg-emerald-600 text-white",
                          isActive && "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
                          !isDone && !isActive && "border-border text-muted-foreground",
                        )}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                      </span>
                      <span
                        className={cn(
                          "text-sm font-medium transition-colors",
                          isActive && "text-emerald-900 dark:text-emerald-100",
                          isDone && "text-foreground",
                          !isDone && !isActive && "text-muted-foreground",
                        )}
                      >
                        {step.label}
                      </span>
                    </>
                  )

                  return (
                    <li key={step.id} aria-current={isActive ? "step" : undefined}>
                      {isDone ? (
                        <button
                          type="button"
                          onClick={() => setCurrentStep(index)}
                          className="flex w-full items-center gap-3 rounded-lg px-1 py-2 text-left transition-colors hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40"
                        >
                          {stepContent}
                        </button>
                      ) : (
                        <div className="flex items-center gap-3 px-1 py-2">{stepContent}</div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </nav>
          </aside>

          <Card className="overflow-hidden border-emerald-100 shadow-sm dark:border-emerald-900">
            <div
              className="h-1 w-full bg-emerald-100 dark:bg-emerald-900"
              role="progressbar"
              aria-label="Setup progress"
              aria-valuemin={1}
              aria-valuemax={STEPS.length}
              aria-valuenow={currentStep + 1}
            >
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
              />
            </div>

            <div className="p-5 sm:p-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={STEPS[currentStep].id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  {currentStep === 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                        Step 1 &middot; Your plate
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-foreground text-balance sm:text-2xl">
                        How do you like to eat?
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground text-pretty">
                        Choose the diet that fits you best and the meals you want planned.
                      </p>

                      <fieldset className="mt-6">
                        <legend className="text-sm font-semibold text-foreground">Diet Type</legend>
                        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                          {DIET_TYPES.map((diet) => {
                            const selected = dietType === diet.value
                            return (
                              <button
                                key={diet.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setDietType(diet.value)}
                                className={cn(
                                  "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                                  selected
                                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50"
                                    : "border-border bg-background hover:border-emerald-300 hover:bg-emerald-50/40 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30",
                                )}
                              >
                                <span
                                  className={cn(
                                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                                    selected
                                      ? "border-emerald-600 bg-emerald-600 text-white"
                                      : "border-muted-foreground/40",
                                  )}
                                >
                                  {selected && <Check className="h-3 w-3" />}
                                </span>
                                <span>
                                  <span className="block text-sm font-semibold text-foreground">{diet.label}</span>
                                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                    {diet.description}
                                  </span>
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </fieldset>

                      <fieldset className="mt-6">
                        <legend className="text-sm font-semibold text-foreground">Meals Per Day</legend>
                        <p className="mt-1 text-xs text-muted-foreground">Select the meals you want planned for you.</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {MEALS.map((meal) => {
                            const selected = mealsPerDay.includes(meal)
                            return (
                              <button
                                key={meal}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setMealsPerDay((prev) => toggleValue(prev, meal))}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                                  selected
                                    ? "border-emerald-600 bg-emerald-600 text-white"
                                    : "border-border bg-background text-foreground hover:border-emerald-300 hover:bg-emerald-50/40",
                                )}
                              >
                                {selected && <Check className="h-3.5 w-3.5" />}
                                {meal}
                              </button>
                            )
                          })}
                        </div>
                      </fieldset>
                    </div>
                  )}

                  {currentStep === 1 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                        Step 2 &middot; Allergens
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-foreground text-balance sm:text-2xl">
                        Anything to leave off your plate?
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground text-pretty">
                        We&apos;ll filter recipes and recommendations that contain these allergens.
                      </p>

                      <fieldset className="mt-6">
                        <legend className="text-sm font-semibold text-foreground">Allergens to Avoid</legend>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {ALLERGENS.map((allergen) => {
                            const selected = allergens.includes(allergen)
                            return (
                              <button
                                key={allergen}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setAllergens((prev) => toggleValue(prev, allergen))}
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2",
                                  selected
                                    ? "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
                                    : "border-border bg-background text-foreground hover:border-amber-300 hover:bg-amber-50/40",
                                )}
                              >
                                {selected && <Check className="h-3.5 w-3.5" />}
                                {allergen}
                              </button>
                            )
                          })}
                        </div>

                        {customAllergens.length > 0 && (
                          <div className="mt-4">
                            <p className="text-xs text-muted-foreground">Your custom allergens</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {customAllergens.map((allergen) => (
                                <span
                                  key={allergen}
                                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-900 dark:bg-amber-950/60 dark:text-amber-100"
                                >
                                  {allergen}
                                  <button
                                    type="button"
                                    aria-label={`Remove ${allergen}`}
                                    onClick={() => setAllergens((prev) => prev.filter((item) => item !== allergen))}
                                    className="rounded-full p-0.5 hover:bg-amber-200 dark:hover:bg-amber-900"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="mt-4 flex gap-2">
                          <label htmlFor="custom-allergen" className="sr-only">
                            Add custom allergen
                          </label>
                          <Input
                            id="custom-allergen"
                            placeholder="Add another (e.g. Celery, Mustard)"
                            value={customAllergen}
                            onChange={(event) => setCustomAllergen(event.target.value)}
                            onKeyDown={(event) => {
                              if (
                                event.key === "Enter" &&
                                !event.nativeEvent.isComposing &&
                                event.keyCode !== 229
                              ) {
                                event.preventDefault()
                                addCustomAllergen()
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={addCustomAllergen}
                            disabled={!customAllergen.trim()}
                            aria-label="Add custom allergen"
                          >
                            <Plus className="h-4 w-4 sm:mr-1.5" />
                            <span className="hidden sm:inline">Add</span>
                          </Button>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          Select none if you don&apos;t have any allergies.
                        </p>
                      </fieldset>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                        Step 3 &middot; Health goals
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-foreground text-balance sm:text-2xl">
                        What are you working toward?
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground text-pretty">
                        Pick every goal that matters to you right now. We&apos;ll prioritize recipes and guidance that
                        support them.
                      </p>

                      <fieldset className="mt-6">
                        <legend className="sr-only">Health Goals</legend>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {HEALTH_GOALS.map((goal) => {
                            const selected = healthGoals.includes(goal.id)
                            return (
                              <button
                                key={goal.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setHealthGoals((prev) => toggleValue(prev, goal.id))}
                                className={cn(
                                  "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                                  selected
                                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100"
                                    : "border-border bg-background text-foreground hover:border-emerald-300 hover:bg-emerald-50/40",
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                                    selected
                                      ? "border-emerald-600 bg-emerald-600 text-white"
                                      : "border-muted-foreground/40",
                                  )}
                                >
                                  {selected && <Check className="h-3 w-3" />}
                                </span>
                                {goal.label}
                              </button>
                            )
                          })}
                        </div>
                        {healthGoals.length > 0 && (
                          <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-400">
                            {healthGoals.length} goal{healthGoals.length > 1 ? "s" : ""} selected
                          </p>
                        )}
                      </fieldset>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                        Step 4 &middot; Body focus
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-foreground text-balance sm:text-2xl">
                        Where do you want to focus?
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground text-pretty">
                        Choose the organs and systems you&apos;d like personalized nutrition recommendations for.
                      </p>

                      <fieldset className="mt-6">
                        <legend className="sr-only">Focus Body Areas</legend>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {BODY_ORGANS.map((organ) => {
                            const selected = bodyOrgans.includes(organ.id)
                            return (
                              <button
                                key={organ.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setBodyOrgans((prev) => toggleValue(prev, organ.id))}
                                className={cn(
                                  "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                                  selected
                                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100"
                                    : "border-border bg-background text-foreground hover:border-emerald-300 hover:bg-emerald-50/40",
                                )}
                              >
                                <span
                                  className={cn(
                                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                                    selected
                                      ? "border-emerald-600 bg-emerald-600 text-white"
                                      : "border-muted-foreground/40",
                                  )}
                                >
                                  {selected && <Check className="h-3 w-3" />}
                                </span>
                                {organ.label}
                              </button>
                            )
                          })}
                        </div>
                      </fieldset>

                      <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
                        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div className="text-sm text-emerald-900 dark:text-emerald-100">
                          <p className="font-semibold">Ready to personalize</p>
                          <p className="mt-1 text-xs leading-relaxed text-emerald-800/80 dark:text-emerald-200/80">
                            {selectedDietLabel} &middot; {mealsPerDay.length} meal{mealsPerDay.length === 1 ? "" : "s"} a
                            day &middot; {allergens.length} allergen{allergens.length === 1 ? "" : "s"} avoided &middot;{" "}
                            {healthGoals.length} goal{healthGoals.length === 1 ? "" : "s"} &middot; {bodyOrgans.length}{" "}
                            focus area{bodyOrgans.length === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {needsMealSelection && (
                    <p id="meal-selection-hint" role="alert" className="mt-6 text-sm font-medium text-destructive">
                      Choose at least one meal to continue.
                    </p>
                  )}

                  <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setCurrentStep((step) => Math.max(0, step - 1))}
                      disabled={currentStep === 0 || saving}
                      className={cn(currentStep === 0 && "invisible")}
                    >
                      <ArrowLeft className="mr-1.5 h-4 w-4" />
                      Back
                    </Button>

                    {currentStep < STEPS.length - 1 ? (
                      <Button
                        type="button"
                        onClick={() => setCurrentStep((step) => Math.min(STEPS.length - 1, step + 1))}
                        disabled={!canContinue}
                        aria-describedby={needsMealSelection ? "meal-selection-hint" : undefined}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        Continue
                        <ArrowRight className="ml-1.5 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={handleFinish}
                        disabled={saving || needsMealSelection}
                        aria-describedby={needsMealSelection ? "meal-selection-hint" : undefined}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            Save &amp; personalize
                            <Check className="ml-1.5 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

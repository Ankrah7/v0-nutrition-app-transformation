"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { BookOpen, ChevronRight, ExternalLink, Globe, Heart, ShoppingCart, Youtube } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { createClient } from "@/lib/supabase/client"
import { AppInstallBanner } from "@/components/app-install-banner"
import { SmartSuggestions } from "@/components/smart-suggestions"
import { CompanionHero } from "@/components/companion/companion-hero"
import { CategoryRail } from "@/components/companion/category-rail"
import { MealCard } from "@/components/companion/meal-card"
import { ScannedItemCard } from "@/components/companion/scanned-item-card"
import { QuickRelog } from "@/components/companion/quick-relog"
import { SectionHeading } from "@/components/companion/section-heading"
import { CompanionDock, type DockPanel } from "@/components/companion/companion-dock"
import {
  MEAL_SELECT,
  PRODUCT_SELECT,
  type DailyTargets,
  type DayMetrics,
  type FilterOption,
  type MealSummary,
  type ProductSummary,
} from "@/components/companion/types"

interface AppSettings {
  grocery_store_enabled: boolean
  nutrition_scanner_enabled: boolean
}

interface BlogPost {
  id: string
  title: string
  description: string | null
  category: string
  image_url: string | null
  external_link: string
  is_featured: boolean
  author: string | null
}

const MEAL_FILTERS: FilterOption[] = [
  { value: "all", label: "All meals" },
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "snacks", label: "Snacks" },
]

const DIET_FILTERS: FilterOption[] = [
  { value: "all", label: "Any diet" },
  { value: "high-fiber", label: "High fiber" },
  { value: "high-protein", label: "High protein" },
  { value: "under-300", label: "Under 300 kcal" },
  { value: "gut-health", label: "Gut health" },
]

const HEALTH_RATING_SCORE: Record<string, number> = { excellent: 4, good: 3, moderate: 2, poor: 1 }

function matchesDiet(meal: MealSummary, diet: string) {
  switch (diet) {
    case "high-fiber":
      return (meal.fiber_g ?? 0) >= 6
    case "high-protein":
      return (meal.protein_g ?? 0) >= 10
    case "under-300":
      return meal.calories != null && meal.calories <= 300
    case "gut-health":
      return (meal.health_tags ?? []).some((tag) => tag.toLowerCase().includes("gut"))
    default:
      return true
  }
}

function matchesQuery(haystack: Array<string | null | undefined>, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return haystack.some((part) => part?.toLowerCase().includes(needle))
}

export default function HomePage() {
  const [user, setUser] = useState<any>(null)
  const [displayName, setDisplayName] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [featuredPosts, setFeaturedPosts] = useState<BlogPost[]>([])
  const [recipes, setRecipes] = useState<MealSummary[]>([])
  const [products, setProducts] = useState<ProductSummary[]>([])
  const [targets, setTargets] = useState<DailyTargets>({ calories: 2000, protein: 50, fiber: 30 })
  const [dailyMetrics, setDailyMetrics] = useState<DayMetrics>({
    fiberGrams: 0,
    fiberGoal: 30,
    waterGlasses: 0,
    waterGoal: 8,
    dozenCompleted: 0,
    dozenTotal: 24,
  })
  const [appSettings, setAppSettings] = useState<AppSettings>({
    grocery_store_enabled: false,
    nutrition_scanner_enabled: false,
  })
  const [query, setQuery] = useState("")
  const [mealFilter, setMealFilter] = useState("all")
  const [dietFilter, setDietFilter] = useState("all")
  const [dockPanel, setDockPanel] = useState<DockPanel | null>(null)
  const [scannerProduct, setScannerProduct] = useState<ProductSummary | null>(null)
  const mealsSectionRef = useRef<HTMLElement>(null)

  const supabase = useMemo(() => createClient(), [])
  const today = new Date().toISOString().split("T")[0]

  useEffect(() => {
    const fetchData = async () => {
      try {
        const settingsRes = await fetch("/api/app-settings")
        if (settingsRes.ok) {
          const data = await settingsRes.json()
          setAppSettings(data)
        }

        const postsRes = await fetch("/api/blog-posts?featured=true&limit=3")
        if (postsRes.ok) {
          const postsData = await postsRes.json()
          setFeaturedPosts(postsData.posts || [])
        }

        const [recipesResult, productsResult] = await Promise.all([
          supabase.from("recipes").select(MEAL_SELECT).limit(60),
          supabase.from("products").select(PRODUCT_SELECT).order("created_at", { ascending: false }).limit(12),
        ])

        const loadedRecipes = ((recipesResult.data as MealSummary[]) ?? []).sort((a, b) => {
          const score = (meal: MealSummary) =>
            (meal.image_url ? 2 : 0) + (meal.calories != null ? 1 : 0) + (meal.fiber_g != null ? 1 : 0)
          return score(b) - score(a)
        })
        setRecipes(loadedRecipes)

        const loadedProducts = ((productsResult.data as ProductSummary[]) ?? []).sort(
          (a, b) =>
            (HEALTH_RATING_SCORE[b.health_rating ?? ""] ?? 0) - (HEALTH_RATING_SCORE[a.health_rating ?? ""] ?? 0),
        )
        setProducts(loadedProducts)

        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user) {
          setUser(user)

          const { data: profile } = await supabase
            .from("user_profiles")
            .select("username, display_name")
            .eq("id", user.id)
            .single()

          setDisplayName(profile?.display_name || profile?.username || user.email?.split("@")[0] || null)

          const [fiberLogResult, hydrationLogResult, dailyDozenLogResult, nutritionGoalsResult] = await Promise.all([
            supabase.from("fiber_logs").select("total_grams, goal_grams").eq("user_id", user.id).eq("date", today).single(),
            supabase.from("hydration_logs").select("glasses, goal").eq("user_id", user.id).eq("date", today).single(),
            supabase
              .from("daily_dozen_logs")
              .select("total_completed, total_servings")
              .eq("user_id", user.id)
              .eq("date", today)
              .single(),
            supabase.from("nutrition_goals").select("*").eq("user_id", user.id).single(),
          ])

          const goals = nutritionGoalsResult.data
          setDailyMetrics({
            fiberGrams: fiberLogResult.data?.total_grams || 0,
            fiberGoal: goals?.daily_fiber_goal || fiberLogResult.data?.goal_grams || 30,
            waterGlasses: hydrationLogResult.data?.glasses || 0,
            waterGoal: goals?.daily_water_glasses || hydrationLogResult.data?.goal || 8,
            dozenCompleted: dailyDozenLogResult.data?.total_completed || 0,
            dozenTotal: dailyDozenLogResult.data?.total_servings || 24,
          })
          setTargets({
            calories: goals?.daily_calorie_goal || 2000,
            protein: goals?.daily_protein_goal || 50,
            fiber: goals?.daily_fiber_goal || 30,
          })
        }
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [supabase, today])

  const updateHydration = async (increment: boolean) => {
    if (!user) return
    const newGlasses = increment
      ? Math.min(dailyMetrics.waterGlasses + 1, 20)
      : Math.max(dailyMetrics.waterGlasses - 1, 0)

    setDailyMetrics((prev) => ({ ...prev, waterGlasses: newGlasses }))

    await supabase.from("hydration_logs").upsert(
      {
        user_id: user.id,
        date: today,
        glasses: newGlasses,
        goal: dailyMetrics.waterGoal,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,date" },
    )
  }

  const filteredMeals = useMemo(() => {
    return recipes.filter((meal) => {
      if (mealFilter !== "all" && meal.category !== mealFilter) return false
      if (!matchesDiet(meal, dietFilter)) return false
      return matchesQuery([meal.name, meal.category, ...(meal.health_tags ?? [])], query)
    })
  }, [recipes, mealFilter, dietFilter, query])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => matchesQuery([product.name, product.brand, product.category], query))
  }, [products, query])

  const hasQuery = query.trim().length > 0
  const hasFilters = mealFilter !== "all" || dietFilter !== "all"
  const resultCount = hasQuery ? filteredMeals.length + filteredProducts.length : null

  const clearFilters = () => {
    setMealFilter("all")
    setDietFilter("all")
    setQuery("")
  }

  const openProduct = (product: ProductSummary) => {
    setScannerProduct(product)
    setDockPanel("scanner")
  }

  const mealsHeading = hasQuery ? "Meals matching your search" : hasFilters ? "Filtered meals" : "Popular meals"
  const productsHeading = user ? "Scanned items" : "Packaged foods"

  if (loading) {
    return <HomePageSkeleton />
  }

  return (
    <div className="min-h-screen bg-background">
      <AppInstallBanner />

      <div className="container mx-auto px-4 pb-28 pt-4 sm:px-6 md:pb-10 lg:px-8">
        <CompanionHero
          isSignedIn={Boolean(user)}
          displayName={displayName}
          targets={targets}
          query={query}
          onQueryChange={setQuery}
          onSubmitSearch={() => mealsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          resultCount={resultCount}
          onOpenChat={() => setDockPanel("chat")}
        />

        {user && (
          <section aria-labelledby="today-heading" className="mb-6">
            <SectionHeading id="today-heading" title="Today's log" />
            <QuickRelog metrics={dailyMetrics} onAdjustWater={updateHydration} />
          </section>
        )}

        <div className="relative">
          <CategoryRail
            mealOptions={MEAL_FILTERS}
            dietOptions={DIET_FILTERS}
            meal={mealFilter}
            diet={dietFilter}
            onMealChange={setMealFilter}
            onDietChange={setDietFilter}
          />

        <section id="meals" ref={mealsSectionRef} aria-labelledby="meals-heading" className="mb-8 scroll-mt-32">
          <SectionHeading
            id="meals-heading"
            title={mealsHeading}
            subtitle={`${filteredMeals.length} ${filteredMeals.length === 1 ? "meal" : "meals"} with per-serving macros`}
            action={
              <Button asChild variant="ghost" size="sm" className="rounded-full text-brand">
                <Link href="/recipes">
                  See all
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />

          {filteredMeals.length > 0 ? (
            <div
              role="group"
              aria-label="Recipes"
              tabIndex={0}
              className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:-mx-6 sm:gap-4 sm:px-6 lg:-mx-8 lg:px-8"
            >
              {filteredMeals.slice(0, 12).map((meal, index) => (
                <div key={meal.id} className="w-56 shrink-0 snap-start sm:w-60">
                  <MealCard meal={meal} priority={index < 2 && !hasQuery && !hasFilters} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center">
              <p className="text-sm font-medium text-foreground">No meals match those filters.</p>
              <p className="mt-1 text-sm text-muted-foreground">Try another meal type or clear your search.</p>
              <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4 rounded-full">
                Clear filters
              </Button>
            </div>
          )}
        </section>

        <section aria-labelledby="scanned-heading" className="mb-8">
          <SectionHeading
            id="scanned-heading"
            title={productsHeading}
            subtitle={
              user
                ? "Tap a product to check its label against your daily reference values."
                : "Look up a label before you buy — no account needed."
            }
          />

          {filteredProducts.length > 0 ? (
            <div
              role="group"
              aria-label="Packaged foods"
              tabIndex={0}
              className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:-mx-6 sm:gap-4 sm:px-6 lg:-mx-8 lg:px-8"
            >
              {filteredProducts.map((product) => (
                <div key={product.id} className="w-64 shrink-0 snap-start sm:w-72">
                  <ScannedItemCard product={product} onSelect={openProduct} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center">
              <p className="text-sm font-medium text-foreground">
                No packaged foods match “{query.trim()}”.
              </p>
              <Button variant="outline" size="sm" onClick={() => setQuery("")} className="mt-4 rounded-full">
                Clear search
              </Button>
            </div>
          )}
        </section>
        </div>

        {user && (
          <section className="mb-8">
            <SmartSuggestions userId={user.id} />
          </section>
        )}

        {featuredPosts.length > 0 && (
          <section aria-labelledby="articles-heading" className="mb-8">
            <SectionHeading
              id="articles-heading"
              title="Featured articles"
              action={
                <Button asChild variant="ghost" size="sm" className="rounded-full text-brand">
                  <Link href="/learn">
                    View all
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              }
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPosts.map((post) => (
                <a
                  key={post.id}
                  href={post.external_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Card className="h-full overflow-hidden rounded-2xl border-border bg-card transition-shadow duration-300 hover:shadow-md">
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={post.image_url || "/images/healthy-eating.jpg"}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <Badge className="absolute left-3 top-3 rounded-full border-transparent bg-background/95 text-foreground shadow-sm backdrop-blur">
                        {post.category}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="line-clamp-2 font-semibold text-foreground transition-colors group-hover:text-primary">
                        {post.title}
                      </h3>
                      {post.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {post.description}
                        </p>
                      )}
                      <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary">
                        <span>Read article</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </div>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          </section>
        )}

        {!user && (
          <section className="mb-8 flex flex-col items-start justify-between gap-4 rounded-3xl border border-border bg-secondary/60 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">Save meals and track your day</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Free to join. Personalize your targets in under a minute.
              </p>
            </div>
            <Button asChild className="rounded-full">
              <Link href="/auth/signup">Create your free account</Link>
            </Button>
          </section>
        )}

        <section aria-labelledby="connect-heading" className="mb-4">
          <SectionHeading id="connect-heading" title="Connect with us" />

          <Card className="overflow-hidden rounded-2xl border-border bg-card">
            <div className="grid md:grid-cols-2">
              <div className="bg-primary p-6 text-primary-foreground sm:p-8">
                <h3 className="mb-4 text-lg font-bold">Follow Our Journey</h3>
                <p className="mb-6 text-sm text-primary-foreground/80">
                  Join our community for the latest plant-based nutrition tips, recipes, and wellness advice.
                </p>
                <div className="space-y-3">
                  {[
                    { href: "https://hoo.be/vitavegehealth", title: "Hoo.be Profile", subtitle: "hoo.be/vitavegehealth" },
                    {
                      href: "https://www.vitavegehealth.org",
                      title: "Official Website",
                      subtitle: "www.vitavegehealth.org",
                    },
                    { href: "/vitavege-kitchen", title: "Order Now", subtitle: "Ready-to-order meals" },
                  ].map((link) => (
                    <a
                      key={link.title}
                      href={link.href}
                      target={link.href.startsWith("http") ? "_blank" : undefined}
                      rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="flex items-center gap-3 rounded-xl bg-primary-foreground/10 p-3 transition-colors hover:bg-primary-foreground/20"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background text-primary">
                        {link.title === "Hoo.be Profile" ? (
                          <span className="text-sm font-bold">H</span>
                        ) : link.title === "Official Website" ? (
                          <Globe className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{link.title}</span>
                        <span className="block truncate text-xs text-primary-foreground/80">{link.subtitle}</span>
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-foreground">
                  <Heart className="h-5 w-5 text-highlight" aria-hidden="true" />
                  Social Media
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      href: "https://www.tiktok.com/@vitavegehealth",
                      name: "TikTok",
                      handle: "@vitavegehealth",
                      bgColor: "bg-foreground",
                      icon: (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-background"
                          aria-hidden="true"
                        >
                          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                        </svg>
                      ),
                    },
                    {
                      href: "https://youtube.com/@vitavegehealth",
                      name: "YouTube",
                      handle: "@vitavegehealth",
                      bgColor: "bg-primary",
                      icon: <Youtube className="h-5 w-5 text-primary-foreground" aria-hidden="true" />,
                    },
                    {
                      href: "https://instagram.com/@vitavegehealth",
                      name: "Instagram",
                      handle: "@vitavegehealth",
                      bgColor: "bg-highlight",
                      icon: <span className="text-sm font-bold text-highlight-foreground">IG</span>,
                    },
                  ].map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:border-primary hover:bg-secondary"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${social.bgColor}`}
                      >
                        {social.icon}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-foreground">{social.name}</span>
                        <span className="block text-xs text-muted-foreground">{social.handle}</span>
                      </span>
                    </a>
                  ))}
                </div>
                {user && (
                  <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <Link href="/learn" className="font-medium text-primary hover:underline">
                      Read the nutrition guides
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </section>
      </div>

      <CompanionDock
        panel={dockPanel}
        onPanelChange={setDockPanel}
        products={products}
        scannerEnabled={appSettings.nutrition_scanner_enabled}
        selectedProduct={scannerProduct}
        isSignedIn={Boolean(user)}
      />
    </div>
  )
}

function HomePageSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 pb-24 pt-4 md:pb-8">
        <Skeleton className="mb-6 h-56 w-full rounded-3xl" />
        <div className="mb-6 flex gap-2 overflow-hidden">
          <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
        </div>
        <div className="flex gap-3 overflow-hidden sm:gap-4">
          <Skeleton className="aspect-[4/3] w-56 shrink-0 rounded-2xl sm:w-60" />
          <Skeleton className="aspect-[4/3] w-56 shrink-0 rounded-2xl sm:w-60" />
          <Skeleton className="aspect-[4/3] w-56 shrink-0 rounded-2xl sm:w-60" />
        </div>
      </div>
    </div>
  )
}

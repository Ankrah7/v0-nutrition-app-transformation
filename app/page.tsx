"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ShoppingCart,
  BookOpen,
  Utensils,
  Instagram,
  Youtube,
  Globe,
  Sparkles,
  Heart,
  Leaf,
  ChefHat,
  ExternalLink,
  ArrowRight,
  Wheat,
  Droplets,
  CheckCircle2,
  Plus,
  Minus,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import { AppInstallBanner } from "@/components/app-install-banner"
import { ProgressAnalytics } from "@/components/progress-analytics"
import { SmartSuggestions } from "@/components/smart-suggestions"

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

interface DailyMetrics {
  fiberGrams: number
  fiberGoal: number
  waterGlasses: number
  waterGoal: number
  dailyDozenCompleted: number
  dailyDozenTotal: number
}

export default function HomePage() {
  const [user, setUser] = useState<any>(null)
  const [displayName, setDisplayName] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [featuredPosts, setFeaturedPosts] = useState<BlogPost[]>([])
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetrics>({
    fiberGrams: 0,
    fiberGoal: 30,
    waterGlasses: 0,
    waterGoal: 8,
    dailyDozenCompleted: 0,
    dailyDozenTotal: 24,
  })
  const [appSettings, setAppSettings] = useState<AppSettings>({
    grocery_store_enabled: false,
    nutrition_scanner_enabled: false,
  })

  const supabase = useMemo(() => createClient(), [])
  const today = new Date().toISOString().split("T")[0]

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch app settings
        const settingsRes = await fetch("/api/app-settings")
        if (settingsRes.ok) {
          const data = await settingsRes.json()
          setAppSettings(data)
        }

        // Fetch featured blog posts
        const postsRes = await fetch("/api/blog-posts?featured=true&limit=3")
        if (postsRes.ok) {
          const postsData = await postsRes.json()
          setFeaturedPosts(postsData.posts || [])
        }

        // Fetch user data
        const { data: { user } } = await supabase.auth.getUser()

        if (user) {
          setUser(user)

          // Fetch user profile
          const { data: profile } = await supabase
            .from("user_profiles")
            .select("username, display_name")
            .eq("id", user.id)
            .single()

          setDisplayName(profile?.display_name || profile?.username || user.email?.split("@")[0] || "there")

          // Fetch daily metrics
          const [fiberLogResult, hydrationLogResult, dailyDozenLogResult, nutritionGoalsResult] = await Promise.all([
            supabase.from("fiber_logs").select("total_grams, goal_grams").eq("user_id", user.id).eq("date", today).single(),
            supabase.from("hydration_logs").select("glasses, goal").eq("user_id", user.id).eq("date", today).single(),
            supabase.from("daily_dozen_logs").select("total_completed, total_servings").eq("user_id", user.id).eq("date", today).single(),
            supabase.from("nutrition_goals").select("*").eq("user_id", user.id).single(),
          ])

          const goals = nutritionGoalsResult.data
          setDailyMetrics({
            fiberGrams: fiberLogResult.data?.total_grams || 0,
            fiberGoal: goals?.daily_fiber_goal || fiberLogResult.data?.goal_grams || 30,
            waterGlasses: hydrationLogResult.data?.glasses || 0,
            waterGoal: goals?.daily_water_glasses || hydrationLogResult.data?.goal || 8,
            dailyDozenCompleted: dailyDozenLogResult.data?.total_completed || 0,
            dailyDozenTotal: dailyDozenLogResult.data?.total_servings || 24,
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

  // Quick update functions for hydration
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

  const fiberPercent = Math.min(Math.round((dailyMetrics.fiberGrams / dailyMetrics.fiberGoal) * 100), 100)
  const waterPercent = Math.min(Math.round((dailyMetrics.waterGlasses / dailyMetrics.waterGoal) * 100), 100)
  const dozenPercent = Math.min(Math.round((dailyMetrics.dailyDozenCompleted / dailyMetrics.dailyDozenTotal) * 100), 100)

  if (loading) {
    return <HomePageSkeleton />
  }

  return (
    <div className="min-h-screen bg-background">
      <AppInstallBanner />

      <div className="container mx-auto px-4 py-6 pb-24 md:pb-8">

        {/* 1. Welcome Message Section */}
        <section className="mb-8">
          {user ? (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Welcome back, {displayName}!
                  </h1>
                  <p className="mt-1 text-muted-foreground">
                    {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/meal-planner">
                      <Utensils className="h-4 w-4" />
                      Plan meals
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/vitavege-kitchen">
                      <ChefHat className="h-4 w-4" />
                      Order food
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="grid lg:grid-cols-2">
                <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                  <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                    Plant-based nutrition companion
                  </p>
                  <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl lg:text-5xl">
                    Plan plant-based meals, track fiber, and build habits that stick.
                  </h1>
                  <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
                    VitaVege brings meal planning, recipes, fiber and hydration logs, and the Daily Dozen checklist
                    into one simple companion built around how you eat.
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Button size="lg" asChild>
                      <Link href="/auth/signup">
                        Create your free account
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button size="lg" variant="outline" asChild>
                      <Link href="/recipes">Browse recipes</Link>
                    </Button>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Free to join. Personalize your profile in under a minute.
                  </p>
                </div>
                <div className="relative min-h-[240px] lg:min-h-[460px]">
                  <Image
                    src="/images/hero-plate.png"
                    alt="A bowl of quinoa, roasted chickpeas, avocado, and fresh vegetables with a glass of water"
                    fill
                    priority
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 2. Featured Articles/Blog Section */}
        {featuredPosts.length > 0 && (
          <section className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground sm:text-xl">Featured articles</h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/learn">
                  View all <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPosts.map((post) => (
                <a
                  key={post.id}
                  href={post.external_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Card className="h-full overflow-hidden border-border bg-card transition-shadow duration-300 hover:shadow-lg">
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={post.image_url || "/images/healthy-eating.jpg"}
                        alt={post.title}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <Badge className="absolute left-3 top-3 border-transparent bg-primary text-primary-foreground">
                        {post.category}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="line-clamp-2 font-semibold text-foreground transition-colors group-hover:text-primary">
                        {post.title}
                      </h3>
                      {post.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.description}</p>
                      )}
                      <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary">
                        <span>Read article</span>
                        <ExternalLink className="h-3 w-3" />
                      </div>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* 3. Frequently Used Tools Section - COMMENTED OUT
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg sm:text-xl font-semibold text-green-800 dark:text-green-100">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/vitavege-kitchen">
              <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer group border-orange-200 dark:border-orange-800 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/50 dark:to-amber-950/50">
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-orange-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <ShoppingCart className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-orange-800 dark:text-orange-200">Order Food</h3>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1 hidden sm:block">VitaVege Kitchen</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/meal-planner">
              <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer group border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/50 dark:to-green-950/50">
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Utensils className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-emerald-800 dark:text-emerald-200">Plan Meals</h3>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 hidden sm:block">Create meal plans</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/daily-dozen">
              <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer group border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950/50 dark:to-teal-950/50">
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-green-800 dark:text-green-200">Daily Dozen</h3>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1 hidden sm:block">Track checklist</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/recipes">
              <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer group border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/50 dark:to-indigo-950/50">
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-purple-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <Leaf className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-purple-800 dark:text-purple-200">Recipes</h3>
                  <p className="text-xs text-purple-600 dark:text-purple-400 mt-1 hidden sm:block">Browse healthy meals</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </section>
        */}

        {/* 3. Smart Suggestions (for logged-in users) - Moved before Progress */}
        {user && (
          <section className="mb-8">
            <SmartSuggestions userId={user.id} />
          </section>
        )}

        {/* 4. Progress Section (for logged-in users) */}
        {user && (
          <section className="mb-8">
            <div className="mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">Today&apos;s progress</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {/* Fiber Card */}
              <Card className="border-border bg-card">
                <CardContent className="p-4 sm:p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="rounded-full bg-primary/10 p-2">
                        <Wheat className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm font-medium">Fiber</span>
                    </div>
                    <span className="text-xl font-bold text-primary">{fiberPercent}%</span>
                  </div>
                  <Progress value={fiberPercent} className="h-2" />
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      {dailyMetrics.fiberGrams}g / {dailyMetrics.fiberGoal}g
                    </p>
                    <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs">
                      <Link href="/fiber-tracker">
                        Log fiber <ChevronRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Hydration Card */}
              <Card className="border-border bg-card">
                <CardContent className="p-4 sm:p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="rounded-full bg-blue-500/10 p-2">
                        <Droplets className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="text-sm font-medium">Water</span>
                    </div>
                    <span className="text-xl font-bold text-blue-600 dark:text-blue-400">{waterPercent}%</span>
                  </div>
                  <Progress value={waterPercent} className="h-2 [&>div]:bg-blue-500" />
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      {dailyMetrics.waterGlasses} / {dailyMetrics.waterGoal} glasses
                    </p>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label="Remove a glass of water"
                        className="h-7 w-7 bg-transparent p-0"
                        onClick={() => updateHydration(false)}
                        disabled={dailyMetrics.waterGlasses <= 0}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label="Add a glass of water"
                        className="h-7 w-7 bg-transparent p-0"
                        onClick={() => updateHydration(true)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Daily Dozen Card */}
              <Card className="border-border bg-card">
                <CardContent className="p-4 sm:p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="rounded-full bg-primary/10 p-2">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm font-medium">Daily Dozen</span>
                    </div>
                    <span className="text-xl font-bold text-primary">{dozenPercent}%</span>
                  </div>
                  <Progress value={dozenPercent} className="h-2" />
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      {dailyMetrics.dailyDozenCompleted} / {dailyMetrics.dailyDozenTotal} servings
                    </p>
                    <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs">
                      <Link href="/daily-dozen">
                        Track checklist <ChevronRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Analytics - COMMENTED OUT
            <ProgressAnalytics userId={user.id} />
            */}
          </section>
        )}

        {/* 5. Connect With Us Section */}
        <section className="mb-8">
              <div className="mb-4 flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground sm:text-xl">Connect with us</h2>
              </div>

              <Card className="overflow-hidden border-border bg-card">
                <div className="grid md:grid-cols-2">
                  {/* Follow Our Journey */}
                  <div className="p-6 sm:p-8 bg-gradient-to-br from-emerald-600 to-green-700 text-white">
                    <h3 className="text-lg font-bold mb-4">Follow Our Journey</h3>
                    <p className="text-emerald-100 text-sm mb-6">
                      Join our community for the latest plant-based nutrition tips, recipes, and wellness advice.
                    </p>
                    <div className="space-y-3">
                      {[
{ href: "https://hoo.be/vitavegehealth", icon: "H", title: "Hoo.be Profile", subtitle: "hoo.be/vitavegehealth" },
{ href: "https://www.vitavegehealth.org", icon: Globe, title: "Official Website", subtitle: "www.vitavegehealth.org" },
                        { href: "/vitavege-kitchen", icon: ShoppingCart, title: "Order Now", subtitle: "Ready-to-order meals" },
                      ].map((link) => (
                        <a
                          key={link.title}
                          href={link.href}
                          target={link.href.startsWith("http") ? "_blank" : undefined}
                          rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="flex items-center gap-3 p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                        >
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
                            {typeof link.icon === "string" ? (
                              <span className="text-green-700 font-bold text-sm">{link.icon}</span>
                            ) : (
                              <link.icon className="h-5 w-5 text-green-700" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-sm">{link.title}</div>
                            <div className="text-xs text-emerald-200 truncate">{link.subtitle}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Social Media */}
                  <div className="p-6 sm:p-8">
                    <h3 className="text-lg font-bold text-green-800 dark:text-green-100 mb-4">Social Media</h3>
                    <div className="space-y-3">
                      {[
        {
          href: "https://www.tiktok.com/@vitavegehealth",
          name: "TikTok",
          handle: "@vitavegehealth",
                          bgColor: "bg-black",
                          icon: (
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                              <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                            </svg>
                          ),
                        },
        {
          href: "https://youtube.com/@vitavegehealth",
          name: "YouTube",
          handle: "@vitavegehealth",
                          bgColor: "bg-red-600",
                          icon: <Youtube className="h-5 w-5 text-white" />,
                        },
        {
          href: "https://instagram.com/vitavegehealth",
          name: "Instagram",
          handle: "@vitavegehealth",
                          bgColor: "bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500",
                          icon: <Instagram className="h-5 w-5 text-white" />,
                        },
                      ].map((social) => (
                        <a
                          key={social.name}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 hover:border-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-xl transition-colors"
                        >
                          <div className={`w-10 h-10 ${social.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                            {social.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-sm text-green-800 dark:text-green-100">{social.name}</div>
                            <div className="text-xs text-muted-foreground">{social.handle}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </section>

      </div>
    </div>
  )
}

function HomePageSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 pb-24 md:pb-8">
        <Skeleton className="h-32 w-full rounded-2xl mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  )
}

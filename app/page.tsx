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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 dark:from-green-950 dark:via-emerald-950 dark:to-green-900 relative overflow-hidden">
      <AppInstallBanner />

      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-green-200/30 dark:bg-green-800/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-emerald-300/20 dark:bg-emerald-700/20 rounded-full blur-lg animate-float" style={{ animationDelay: "2s" }}></div>
        <div className="absolute bottom-40 left-1/4 w-40 h-40 bg-green-100/40 dark:bg-green-800/20 rounded-full blur-2xl animate-float" style={{ animationDelay: "4s" }}></div>
      </div>

      <div className="container mx-auto px-4 py-6 pb-24 md:pb-8 relative z-10">

        {/* 1. Welcome Message Section */}
        <section className="mb-8">
          {user ? (
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-green-100 dark:border-green-800">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-green-800 dark:text-green-100">
                    Welcome back, {displayName}!
                  </h1>
                  <p className="text-green-600 dark:text-green-400 mt-1">
                    {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/meal-planner">
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      <Utensils className="mr-2 h-4 w-4" />
                      Plan Meals
                    </Button>
                  </Link>
                  <Link href="/vitavege-kitchen">
                    <Button variant="outline" className="border-emerald-600 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-400 dark:text-emerald-400">
                      <ChefHat className="mr-2 h-4 w-4" />
                      Order Food
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 mx-auto">
                  <Image src="/logo.png" alt="VitaVege Logo" fill className="object-contain drop-shadow-2xl" />
                </div>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-green-800 dark:text-green-100 mb-4">
                Welcome to VitaVege
              </h1>
              <p className="text-green-600 dark:text-green-400 text-lg mb-6 max-w-xl mx-auto">
                Your trusted companion for plant-based nutrition and healthy living.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/signup">
                  <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Sparkles className="mr-2 h-5 w-5" />
                    Get Started
                  </Button>
                </Link>
                <Link href="/learn">
                  <Button size="lg" variant="outline" className="border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400">
                    <BookOpen className="mr-2 h-5 w-5" />
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* 2. Featured Articles/Blog Section */}
        {featuredPosts.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-emerald-600" />
                <h2 className="text-lg sm:text-xl font-semibold text-green-800 dark:text-green-100">Featured Articles</h2>
              </div>
              <Link href="/learn">
                <Button variant="ghost" size="sm" className="text-emerald-600 hover:text-emerald-700">
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredPosts.map((post) => (
                <a
                  key={post.id}
                  href={post.external_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300 border-green-100 dark:border-green-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={post.image_url || "/images/healthy-eating.jpg"}
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <Badge className="absolute top-3 left-3 bg-emerald-600 text-white">
                        {post.category}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-green-800 dark:text-green-100 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        {post.title}
                      </h3>
                      {post.description && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{post.description}</p>
                      )}
                      <div className="flex items-center gap-1 mt-3 text-xs text-emerald-600">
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
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg sm:text-xl font-semibold text-green-800 dark:text-green-100">Today&apos;s Progress</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {/* Fiber Card */}
              <Card className="border-emerald-200 dark:border-emerald-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-full bg-emerald-100 dark:bg-emerald-900">
                        <Wheat className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="font-medium text-sm">Fiber</span>
                    </div>
                    <span className="text-xl font-bold text-emerald-600">{fiberPercent}%</span>
                  </div>
                  <Progress value={fiberPercent} className="h-2" />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-muted-foreground">{dailyMetrics.fiberGrams}g / {dailyMetrics.fiberGoal}g</p>
                    <Link href="/fiber-tracker">
                      <Button variant="ghost" size="sm" className="h-6 text-xs px-2">
                        Log <ChevronRight className="h-3 w-3 ml-0.5" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Hydration Card */}
              <Card className="border-blue-200 dark:border-blue-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900">
                        <Droplets className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="font-medium text-sm">Water</span>
                    </div>
                    <span className="text-xl font-bold text-blue-600">{waterPercent}%</span>
                  </div>
                  <Progress value={waterPercent} className="h-2 [&>div]:bg-blue-500" />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-muted-foreground">{dailyMetrics.waterGlasses} / {dailyMetrics.waterGoal} glasses</p>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 w-6 p-0 bg-transparent"
                        onClick={() => updateHydration(false)}
                        disabled={dailyMetrics.waterGlasses <= 0}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 w-6 p-0 bg-transparent"
                        onClick={() => updateHydration(true)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Daily Dozen Card */}
              <Card className="border-green-200 dark:border-green-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-full bg-green-100 dark:bg-green-900">
                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="font-medium text-sm">Daily Dozen</span>
                    </div>
                    <span className="text-xl font-bold text-green-600">{dozenPercent}%</span>
                  </div>
                  <Progress value={dozenPercent} className="h-2 [&>div]:bg-green-500" />
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-muted-foreground">{dailyMetrics.dailyDozenCompleted} / {dailyMetrics.dailyDozenTotal} servings</p>
                    <Link href="/daily-dozen">
                      <Button variant="ghost" size="sm" className="h-6 text-xs px-2">
                        Track <ChevronRight className="h-3 w-3 ml-0.5" />
                      </Button>
                    </Link>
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
              <div className="flex items-center gap-2 mb-4">
                <Heart className="h-5 w-5 text-emerald-600" />
                <h2 className="text-lg sm:text-xl font-semibold text-green-800 dark:text-green-100">Connect With Us</h2>
              </div>

              <Card className="overflow-hidden border-green-200 dark:border-green-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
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

            {/* 7. Footer CTA Section */}
            {!user && (
              <section className="text-center py-12 mb-8">
                <div className="bg-gradient-to-br from-emerald-600 to-green-700 rounded-2xl p-8 sm:p-12">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                    Ready to Transform Your Health?
                  </h2>
                  <p className="text-emerald-100 mb-6 max-w-xl mx-auto">
                    Join thousands of people embracing plant-based nutrition for a healthier, more vibrant life.
                  </p>
                  <Link href="/auth/signup">
                    <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50">
                      <Sparkles className="mr-2 h-5 w-5" />
                      Start Your Journey
                    </Button>
                  </Link>
                </div>
              </section>
        )}
      </div>
    </div>
  )
}

function HomePageSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 dark:from-green-950 dark:via-emerald-950 dark:to-green-900">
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

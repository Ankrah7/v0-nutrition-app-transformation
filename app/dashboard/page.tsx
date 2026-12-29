"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import {
  Leaf,
  UtensilsCrossed,
  Heart,
  ShoppingCart,
  TrendingUp,
  Calendar,
  Carrot,
  ChevronRight,
  Droplets,
  Wheat,
  Target,
  Award,
  Plus,
  Minus,
  CheckCircle2,
  Clock,
  Salad,
  BookOpen,
  AlertCircle,
} from "lucide-react"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { ProgressAnalytics } from "@/components/progress-analytics"
import { SmartSuggestions } from "@/components/smart-suggestions"
import { GoalTrackingCard } from "@/components/goal-tracking-card"

interface DashboardData {
  displayName: string | null
  username: string | null
  savedMealPlansCount: number
  favoritesCount: number
  groceryListsCount: number
  recentMealPlan: {
    id: string
    name: string
    created_at: string
    days_count: number
  } | null
  healthGoals: string[]
  dietaryPreference: string | null
}

interface DailyMetrics {
  fiberGrams: number
  fiberGoal: number
  waterGlasses: number
  waterGoal: number
  dailyDozenCompleted: number
  dailyDozenTotal: number
}

interface WeeklyStats {
  avgFiberIntake: number
  avgWaterIntake: number
  dailyDozenStreak: number
  totalMealsPlanned: number
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [authChecked, setAuthChecked] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    displayName: null,
    username: null,
    savedMealPlansCount: 0,
    favoritesCount: 0,
    groceryListsCount: 0,
    recentMealPlan: null,
    healthGoals: [],
    dietaryPreference: null,
  })
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetrics>({
    fiberGrams: 0,
    fiberGoal: 30,
    waterGlasses: 0,
    waterGoal: 8,
    dailyDozenCompleted: 0,
    dailyDozenTotal: 24,
  })
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats>({
    avgFiberIntake: 0,
    avgWaterIntake: 0,
    dailyDozenStreak: 0,
    totalMealsPlanned: 0,
  })
  const router = useRouter()

  const supabase = useMemo(() => createClient(), [])
  const today = new Date().toISOString().split("T")[0]

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoadError(false)
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        setAuthChecked(true)

        if (!user) {
          router.replace("/auth/login?redirect=/dashboard")
          return
        }

        setUser(user)

        // Fetch all dashboard data in parallel
        const [
          profileResult,
          preferencesResult,
          mealPlansResult,
          favoritesResult,
          groceryListsResult,
          fiberLogResult,
          hydrationLogResult,
          dailyDozenLogResult,
          weeklyFiberResult,
          weeklyHydrationResult,
          weeklyDozenResult,
          nutritionGoalsResult,
        ] = await Promise.all([
          supabase.from("user_profiles").select("username, display_name").eq("id", user.id).single(),
          supabase.from("user_preferences").select("health_goals, dietary_preference").eq("user_id", user.id).single(),
          supabase
            .from("saved_meal_plans")
            .select("id, plan_name, created_at, days_count")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
          supabase.from("recipe_favorites").select("id", { count: "exact" }).eq("user_id", user.id),
          supabase.from("saved_grocery_lists").select("id", { count: "exact" }).eq("user_id", user.id),
          supabase
            .from("fiber_logs")
            .select("total_grams, goal_grams")
            .eq("user_id", user.id)
            .eq("date", today)
            .single(),
          supabase.from("hydration_logs").select("glasses, goal").eq("user_id", user.id).eq("date", today).single(),
          supabase
            .from("daily_dozen_logs")
            .select("total_completed, total_servings")
            .eq("user_id", user.id)
            .eq("date", today)
            .single(),
          // Weekly stats - last 7 days
          supabase
            .from("fiber_logs")
            .select("total_grams")
            .eq("user_id", user.id)
            .gte("date", getDateDaysAgo(7)),
          supabase.from("hydration_logs").select("glasses").eq("user_id", user.id).gte("date", getDateDaysAgo(7)),
          supabase
            .from("daily_dozen_logs")
            .select("total_completed, date")
            .eq("user_id", user.id)
            .gte("date", getDateDaysAgo(30))
            .order("date", { ascending: false }),
          supabase.from("nutrition_goals").select("*").eq("user_id", user.id).single(),
        ])

        // Set dashboard data
        setDashboardData({
          displayName: profileResult.data?.display_name || null,
          username: profileResult.data?.username || null,
          savedMealPlansCount: mealPlansResult.data?.length || 0,
          favoritesCount: favoritesResult.count || 0,
          groceryListsCount: groceryListsResult.count || 0,
          recentMealPlan: mealPlansResult.data?.[0]
            ? {
                id: mealPlansResult.data[0].id,
                name: mealPlansResult.data[0].plan_name,
                created_at: mealPlansResult.data[0].created_at,
                days_count: mealPlansResult.data[0].days_count,
              }
            : null,
          healthGoals: preferencesResult.data?.health_goals || [],
          dietaryPreference: preferencesResult.data?.dietary_preference || null,
        })

        // Set daily metrics from tracking tables or defaults
        const goals = nutritionGoalsResult.data
        setDailyMetrics({
          fiberGrams: fiberLogResult.data?.total_grams || 0,
          fiberGoal: goals?.daily_fiber_goal || fiberLogResult.data?.goal_grams || 30,
          waterGlasses: hydrationLogResult.data?.glasses || 0,
          waterGoal: goals?.daily_water_glasses || hydrationLogResult.data?.goal || 8,
          dailyDozenCompleted: dailyDozenLogResult.data?.total_completed || 0,
          dailyDozenTotal: dailyDozenLogResult.data?.total_servings || 24,
        })

        // Calculate weekly stats
        const weeklyFiberData = weeklyFiberResult.data || []
        const weeklyHydrationData = weeklyHydrationResult.data || []
        const weeklyDozenData = weeklyDozenResult.data || []

        const avgFiber =
          weeklyFiberData.length > 0
            ? weeklyFiberData.reduce((sum: number, d: any) => sum + (d.total_grams || 0), 0) / weeklyFiberData.length
            : 0
        const avgWater =
          weeklyHydrationData.length > 0
            ? weeklyHydrationData.reduce((sum: number, d: any) => sum + (d.glasses || 0), 0) /
              weeklyHydrationData.length
            : 0

        // Calculate streak
        let streak = 0
        const sortedDozenData = [...weeklyDozenData].sort(
          (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        )
        for (const log of sortedDozenData) {
          if ((log as any).total_completed >= 20) {
            streak++
          } else {
            break
          }
        }

        setWeeklyStats({
          avgFiberIntake: Math.round(avgFiber * 10) / 10,
          avgWaterIntake: Math.round(avgWater * 10) / 10,
          dailyDozenStreak: streak,
          totalMealsPlanned:
            mealPlansResult.data?.reduce((sum: number, p: any) => sum + (p.days_count || 0) * 3, 0) || 0,
        })

        setLoading(false)
      } catch (error) {
        console.error("Dashboard load error:", error)
        setAuthChecked(true)
        setLoading(false)
        setLoadError(true)
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [router, supabase, today])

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

  if (!authChecked || loading) {
    return <DashboardSkeleton />
  }

  const fiberPercent = Math.min(Math.round((dailyMetrics.fiberGrams / dailyMetrics.fiberGoal) * 100), 100)
  const waterPercent = Math.min(Math.round((dailyMetrics.waterGlasses / dailyMetrics.waterGoal) * 100), 100)
  const dozenPercent = Math.min(
    Math.round((dailyMetrics.dailyDozenCompleted / dailyMetrics.dailyDozenTotal) * 100),
    100,
  )

  const displayName = dashboardData.displayName || dashboardData.username || "there"

  const quickActions = [
    {
      title: "Plan Meals",
      description: "Create a new meal plan",
      href: "/meal-planner",
      icon: UtensilsCrossed,
      color: "bg-emerald-500",
    },
    {
      title: "Daily Dozen",
      description: "Track your checklist",
      href: "/daily-dozen",
      icon: CheckCircle2,
      color: "bg-green-500",
    },
    {
      title: "Track Fiber",
      description: "Log your daily intake",
      href: "/fiber-tracker",
      icon: Wheat,
      color: "bg-amber-500",
    },
    {
      title: "Order Food",
      description: "VitaVege Kitchen",
      href: "/vitavege-kitchen",
      icon: ShoppingCart,
      color: "bg-orange-500",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 lg:py-8 pb-24 md:pb-8">
        <Breadcrumbs items={[{ label: "Dashboard" }]} />

        {loadError && (
          <div
            role="alert"
            className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p className="flex-1">
              We couldn&apos;t load your latest dashboard data. Some figures may be out of date.
            </p>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        )}

        {/* Welcome Header */}
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">Welcome back, {displayName}!</h1>
          <p className="text-xs sm:text-sm lg:text-base text-muted-foreground mt-1">
            Here&apos;s your nutrition dashboard for{" "}
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          {dashboardData.dietaryPreference && (
            <Badge variant="secondary" className="mt-2 capitalize">
              {dashboardData.dietaryPreference}
            </Badge>
          )}
        </div>

        {/* Today's Progress - Main Metrics */}
        <h2 className="text-base sm:text-lg font-semibold mb-3 flex items-center gap-2">
          <Target className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
          Today&apos;s Progress
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6 lg:mb-8">
          {/* Fiber Card */}
          <Card className="border-emerald-200 dark:border-emerald-800 hover:shadow-md transition-shadow">
            <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="p-1.5 sm:p-2 rounded-full bg-emerald-100 dark:bg-emerald-900">
                    <Wheat className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="font-medium text-xs sm:text-sm lg:text-base">Fiber Intake</span>
                </div>
                <span className="text-lg sm:text-xl lg:text-2xl font-bold text-emerald-600">{fiberPercent}%</span>
              </div>
              <Progress value={fiberPercent} className="h-1.5 sm:h-2" />
              <div className="flex justify-between items-center mt-1.5 sm:mt-2">
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  {dailyMetrics.fiberGrams}g of {dailyMetrics.fiberGoal}g goal
                </p>
                <Link href="/fiber-tracker">
                  <Button variant="ghost" size="sm" className="h-6 text-[10px] sm:text-xs px-2">
                    Log <ChevronRight className="h-3 w-3 ml-0.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Hydration Card - Interactive */}
          <Card className="border-green-200 dark:border-green-800 hover:shadow-md transition-shadow">
            <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="p-1.5 sm:p-2 rounded-full bg-green-100 dark:bg-green-900">
                    <Droplets className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="font-medium text-xs sm:text-sm lg:text-base">Hydration</span>
                </div>
                <span className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600">{waterPercent}%</span>
              </div>
              <Progress value={waterPercent} className="h-1.5 sm:h-2 [&>div]:bg-green-500" />
              <div className="flex justify-between items-center mt-1.5 sm:mt-2">
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  {dailyMetrics.waterGlasses} of {dailyMetrics.waterGoal} glasses
                </p>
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
          <Card className="border-green-200 dark:border-green-800 hover:shadow-md transition-shadow">
            <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="p-1.5 sm:p-2 rounded-full bg-green-100 dark:bg-green-900">
                    <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="font-medium text-xs sm:text-sm lg:text-base">Daily Dozen</span>
                </div>
                <span className="text-lg sm:text-xl lg:text-2xl font-bold text-green-600">{dozenPercent}%</span>
              </div>
              <Progress value={dozenPercent} className="h-1.5 sm:h-2 [&>div]:bg-green-500" />
              <div className="flex justify-between items-center mt-1.5 sm:mt-2">
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  {dailyMetrics.dailyDozenCompleted} of {dailyMetrics.dailyDozenTotal} servings
                </p>
                <Link href="/daily-dozen">
                  <Button variant="ghost" size="sm" className="h-6 text-[10px] sm:text-xs px-2">
                    Track <ChevronRight className="h-3 w-3 ml-0.5" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <h2 className="text-base sm:text-lg font-semibold mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 mb-4 sm:mb-6 lg:mb-8">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href}>
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6 text-center">
                  <div
                    className={`mx-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full ${action.color} flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-110 transition-transform`}
                  >
                    <action.icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <h3 className="font-medium text-xs sm:text-sm">{action.title}</h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 hidden sm:block">
                    {action.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Stats and Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {/* Weekly Overview */}
          <Card>
            <CardHeader className="px-3 sm:px-6 py-3 sm:py-4">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                Weekly Overview
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">Your 7-day nutrition summary</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 sm:space-y-3 px-3 sm:px-6">
              <div className="flex items-center justify-between p-2 sm:p-3 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Wheat className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                  <span className="text-xs sm:text-sm">Avg. Daily Fiber</span>
                </div>
                <span className="font-bold text-base sm:text-lg">{weeklyStats.avgFiberIntake}g</span>
              </div>
              <div className="flex items-center justify-between p-2 sm:p-3 bg-green-50 dark:bg-green-950/50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Droplets className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                  <span className="text-xs sm:text-sm">Avg. Daily Water</span>
                </div>
                <span className="font-bold text-base sm:text-lg">{weeklyStats.avgWaterIntake} glasses</span>
              </div>
              <div className="flex items-center justify-between p-2 sm:p-3 bg-amber-50 dark:bg-amber-950/50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Award className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
                  <span className="text-xs sm:text-sm">Daily Dozen Streak</span>
                </div>
                <span className="font-bold text-base sm:text-lg">{weeklyStats.dailyDozenStreak} days</span>
              </div>
            </CardContent>
          </Card>

          {/* Your Journey */}
          <Card>
            <CardHeader className="px-3 sm:px-6 py-3 sm:py-4">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Leaf className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                Your Journey
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">Nutrition companion stats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 sm:space-y-3 px-3 sm:px-6">
              <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                  <span className="text-xs sm:text-sm">Meal Plans Created</span>
                </div>
                <span className="font-bold text-base sm:text-lg">{dashboardData.savedMealPlansCount}</span>
              </div>
              <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
                  <span className="text-xs sm:text-sm">Favorite Recipes</span>
                </div>
                <span className="font-bold text-base sm:text-lg">{dashboardData.favoritesCount}</span>
              </div>
              <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
                  <span className="text-xs sm:text-sm">Grocery Lists Saved</span>
                </div>
                <span className="font-bold text-base sm:text-lg">{dashboardData.groceryListsCount}</span>
              </div>
              <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Salad className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
                  <span className="text-xs sm:text-sm">Total Meals Planned</span>
                </div>
                <span className="font-bold text-base sm:text-lg">{weeklyStats.totalMealsPlanned}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Smart Suggestions */}
        {user && (
          <div className="mb-4 sm:mb-6">
            <SmartSuggestions userId={user.id} />
          </div>
        )}

        {/* Health Goals & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Health Goals */}
          {dashboardData.healthGoals.length > 0 && (
            <Card>
              <CardHeader className="px-3 sm:px-6 py-3 sm:py-4">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Target className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                  Your Health Goals
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">Focus areas from your preferences</CardDescription>
              </CardHeader>
              <CardContent className="px-3 sm:px-6">
                <div className="flex flex-wrap gap-2">
                  {dashboardData.healthGoals.map((goal, index) => (
                    <Badge key={index} variant="secondary" className="capitalize text-xs sm:text-sm">
                      {goal.replace(/-/g, " ")}
                    </Badge>
                  ))}
                </div>
                <Link href="/account?tab=preferences" className="block mt-3">
                  <Button variant="outline" size="sm" className="w-full text-xs sm:text-sm bg-transparent">
                    Update Goals
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Recent Meal Plan */}
          <Card>
            <CardHeader className="px-3 sm:px-6 py-3 sm:py-4">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                Recent Activity
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">Your latest meal planning</CardDescription>
            </CardHeader>
            <CardContent className="px-3 sm:px-6">
              {dashboardData.recentMealPlan ? (
                <div className="space-y-3 sm:space-y-4">
                  <div className="p-3 sm:p-4 border rounded-lg bg-muted/30">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-sm sm:text-base truncate">
                          {dashboardData.recentMealPlan.name}
                        </h4>
                        <p className="text-[10px] sm:text-sm text-muted-foreground">
                          {dashboardData.recentMealPlan.days_count} days • Created{" "}
                          {new Date(dashboardData.recentMealPlan.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Link href="/account?tab=saved-plans">
                        <Button variant="ghost" size="sm" className="text-xs sm:text-sm px-2 sm:px-3">
                          View <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                  <Link href="/meal-planner">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-xs sm:text-sm">
                      <UtensilsCrossed className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-2" />
                      Create New Meal Plan
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-4 sm:py-6">
                  <Carrot className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-2 sm:mb-3" />
                  <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">No meal plans yet</p>
                  <Link href="/meal-planner">
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-xs sm:text-sm">
                      Create Your First Plan
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Progress Analytics */}
        {user && (
          <div className="mt-4 sm:mt-6">
            <ProgressAnalytics userId={user.id} />
          </div>
        )}

        {/* Goal Tracking */}
        {user && (
          <div className="mt-4 sm:mt-6">
            <GoalTrackingCard userId={user.id} />
          </div>
        )}

        {/* Explore More */}
        <div className="mt-4 sm:mt-6">
          <Card className="bg-gradient-to-r from-emerald-500 to-green-600 text-white">
            <CardContent className="py-4 sm:py-6 px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                <div className="text-center sm:text-left">
                  <h3 className="font-semibold text-base sm:text-lg mb-1">Explore Nutrition Resources</h3>
                  <p className="text-emerald-100 text-xs sm:text-sm">
                    Learn about plant-based nutrition and healthy eating
                  </p>
                </div>
                <Link href="/learn">
                  <Button variant="secondary" className="whitespace-nowrap">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Learning Center
                  </Button>
                </Link>
                <a href="https://www.pcrm.org/" target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" className="whitespace-nowrap">
                    <BookOpen className="h-4 w-4 mr-2" />
                    PCRM
                  </Button>
                </a>
                <a href="https://nutritionfacts.org/" target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" className="whitespace-nowrap">
                    <BookOpen className="h-4 w-4 mr-2" />
                    NutritionFacts.org
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function getDateDaysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString().split("T")[0]
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white dark:from-emerald-950 dark:to-background">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 lg:py-8 pb-24 md:pb-8">
        <Skeleton className="h-4 w-20 mb-4" />
        <Skeleton className="h-7 sm:h-9 w-48 sm:w-64 mb-2" />
        <Skeleton className="h-4 sm:h-5 w-36 sm:w-48 mb-4 sm:mb-8" />

        <Skeleton className="h-5 w-32 mb-3" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-8">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6">
                <Skeleton className="h-5 sm:h-6 w-full mb-2" />
                <Skeleton className="h-1.5 sm:h-2 w-full mb-2" />
                <Skeleton className="h-3 sm:h-4 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>

        <Skeleton className="h-5 sm:h-6 w-28 sm:w-32 mb-3 sm:mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-8">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="pt-4 sm:pt-6 px-3 sm:px-6 text-center">
                <Skeleton className="h-10 w-10 sm:h-12 sm:w-12 rounded-full mx-auto mb-2 sm:mb-3" />
                <Skeleton className="h-3 sm:h-4 w-16 sm:w-20 mx-auto mb-1" />
                <Skeleton className="h-2.5 sm:h-3 w-12 sm:w-16 mx-auto hidden sm:block" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

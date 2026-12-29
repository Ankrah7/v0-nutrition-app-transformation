"use client"

import React from "react"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import {
  Sparkles,
  Lightbulb,
  TrendingUp,
  Clock,
  Leaf,
  ChefHat,
  ArrowRight,
  RefreshCw,
  Wheat,
  Droplets,
  Star,
  Zap,
  BookOpen,
  FileText,
  Download,
  ExternalLink,
} from "lucide-react"

interface SmartSuggestionsProps {
  userId: string
}

interface Suggestion {
  id: string
  type: "recipe" | "tip" | "goal" | "achievement" | "book" | "factsheet"
  title: string
  description: string
  action?: {
    label: string
    href: string
  }
  secondaryAction?: {
    label: string
    href: string
  }
  icon: React.ReactNode
  priority: number
  recipe?: any
  imageUrl?: string
  author?: string
}

interface BookRecommendation {
  id: string
  title: string
  author: string | null
  description: string | null
  cover_image_url: string | null
  purchase_url: string | null
  preview_url: string | null
  health_goals: string[]
  body_organs: string[]
  category: string
  is_featured: boolean
}

interface FactsheetRecommendation {
  id: string
  title: string
  description: string | null
  thumbnail_url: string | null
  file_url: string | null
  external_link: string | null
  file_type: string
  health_goals: string[]
  body_organs: string[]
  category: string
  is_featured: boolean
}

export function SmartSuggestions({ userId }: SmartSuggestionsProps) {
  const [loading, setLoading] = useState(true)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const supabase = useMemo(() => createClient(), [])
  const today = new Date().toISOString().split("T")[0]

  const generateSuggestions = async () => {
    setRefreshing(true)
    try {
      // Fetch user data for personalized suggestions
      const [
        preferencesResult,
        fiberLogResult,
        hydrationLogResult,
        dozenLogResult,
        goalsResult,
        favoritesResult,
        mealPlansResult,
        weeklyFiberResult,
        weeklyDozenResult,
      ] = await Promise.all([
        supabase.from("user_preferences").select("*").eq("user_id", userId).single(),
        supabase.from("fiber_logs").select("total_grams, goal_grams").eq("user_id", userId).eq("date", today).single(),
        supabase.from("hydration_logs").select("glasses, goal").eq("user_id", userId).eq("date", today).single(),
        supabase.from("daily_dozen_logs").select("total_completed, items").eq("user_id", userId).eq("date", today).single(),
        supabase.from("nutrition_goals").select("*").eq("user_id", userId).single(),
        supabase.from("recipe_favorites").select("recipe_id").eq("user_id", userId),
        supabase.from("saved_meal_plans").select("id").eq("user_id", userId),
        supabase.from("fiber_logs").select("total_grams, goal_grams").eq("user_id", userId).gte("date", getDateDaysAgo(7)),
        supabase.from("daily_dozen_logs").select("total_completed").eq("user_id", userId).gte("date", getDateDaysAgo(7)),
      ])

      const preferences = preferencesResult.data
      const fiberLog = fiberLogResult.data
      const hydrationLog = hydrationLogResult.data
      const dozenLog = dozenLogResult.data
      const goals = goalsResult.data
      const favorites = favoritesResult.data || []
      const mealPlans = mealPlansResult.data || []
      const weeklyFiber = weeklyFiberResult.data || []
      const weeklyDozen = weeklyDozenResult.data || []

      // Get user health goals and body organs for personalized recommendations
      const userHealthGoals = preferences?.health_goals || []
      const userBodyOrgans = (preferences as any)?.body_organs || []

      // Fetch book and factsheet recommendations based on user preferences
      const healthGoalsParam = userHealthGoals.length > 0 ? userHealthGoals.join(",") : ""
      const bodyOrgansParam = userBodyOrgans.length > 0 ? userBodyOrgans.join(",") : ""

      const [booksResponse, factsheetsResponse] = await Promise.all([
        fetch(`/api/book-recommendations?healthGoals=${healthGoalsParam}&bodyOrgans=${bodyOrgansParam}`),
        fetch(`/api/factsheet-recommendations?healthGoals=${healthGoalsParam}&bodyOrgans=${bodyOrgansParam}`),
      ])

      let books: BookRecommendation[] = []
      let factsheets: FactsheetRecommendation[] = []

      if (booksResponse.ok) {
        const booksData = await booksResponse.json()
        books = booksData.books || []
      }

      if (factsheetsResponse.ok) {
        const factsheetsData = await factsheetsResponse.json()
        factsheets = factsheetsData.factsheets || []
      }

      const newSuggestions: Suggestion[] = []

      // Time-based meal suggestions
      const hour = new Date().getHours()
      if (hour >= 6 && hour < 10) {
        newSuggestions.push({
          id: "breakfast-time",
          type: "tip",
          title: "Start Your Day Right",
          description: "A fiber-rich breakfast helps maintain energy levels. Try oatmeal with berries!",
          action: { label: "Browse Breakfast", href: "/meal-planner" },
          icon: <Clock className="h-5 w-5 text-amber-500" />,
          priority: 1,
        })
      } else if (hour >= 11 && hour < 14) {
        newSuggestions.push({
          id: "lunch-time",
          type: "tip",
          title: "Lunch Ideas",
          description: "Power through your afternoon with a hearty plant-based lunch rich in protein.",
          action: { label: "Get Recipes", href: "/meal-planner" },
          icon: <ChefHat className="h-5 w-5 text-emerald-500" />,
          priority: 1,
        })
      }

      // Hydration reminder based on current progress
      const waterGlasses = hydrationLog?.glasses || 0
      const waterGoal = goals?.daily_water_glasses || 8
      const waterPercent = (waterGlasses / waterGoal) * 100

      if (waterPercent < 50 && hour >= 12) {
        newSuggestions.push({
          id: "hydration-reminder",
          type: "goal",
          title: "Stay Hydrated!",
          description: `You've had ${waterGlasses} of ${waterGoal} glasses today. Time for a water break!`,
          icon: <Droplets className="h-5 w-5 text-green-500" />,
          priority: 2,
        })
      }

      // Fiber goal suggestion
      const fiberGrams = fiberLog?.total_grams || 0
      const fiberGoal = goals?.daily_fiber_goal || 30
      const fiberPercent = (fiberGrams / fiberGoal) * 100

      if (fiberPercent < 50 && hour >= 14) {
        newSuggestions.push({
          id: "fiber-boost",
          type: "goal",
          title: "Boost Your Fiber Intake",
          description: `Only ${fiberGrams}g of ${fiberGoal}g fiber today. Add legumes, whole grains, or vegetables to your next meal.`,
          action: { label: "Track Fiber", href: "/fiber-tracker" },
          icon: <Wheat className="h-5 w-5 text-amber-600" />,
          priority: 2,
        })
      }

      // Daily Dozen progress
      const dozenCompleted = dozenLog?.total_completed || 0
      const dozenItems = dozenLog?.items || {}

      if (dozenCompleted < 12 && hour >= 15) {
        // Find missing categories
        const missingCategories: string[] = []
        const categories = ["beans", "berries", "fruits", "cruciferous", "greens", "vegetables", "flaxseeds", "nuts", "spices", "grains", "beverages", "exercise"]
        
        for (const cat of categories) {
          if (!dozenItems[cat] || dozenItems[cat] < 1) {
            missingCategories.push(cat)
          }
        }

        if (missingCategories.length > 0) {
          newSuggestions.push({
            id: "daily-dozen-missing",
            type: "goal",
            title: "Complete Your Daily Dozen",
            description: `You're missing: ${missingCategories.slice(0, 3).join(", ")}${missingCategories.length > 3 ? " and more" : ""}`,
            action: { label: "Log Now", href: "/daily-dozen" },
            icon: <Star className="h-5 w-5 text-amber-500" />,
            priority: 1,
          })
        }
      }

      // Weekly progress insights
      const avgWeeklyFiber = weeklyFiber.length > 0
        ? weeklyFiber.reduce((sum: number, d: any) => sum + (d.total_grams || 0), 0) / weeklyFiber.length
        : 0

      const weeklyFiberGoalMet = weeklyFiber.filter(
        (d: any) => d.total_grams >= (d.goal_grams || fiberGoal)
      ).length

      if (weeklyFiberGoalMet >= 5) {
        newSuggestions.push({
          id: "fiber-streak",
          type: "achievement",
          title: "Fiber Champion!",
          description: `You've met your fiber goal ${weeklyFiberGoalMet} days this week. Keep it up!`,
          icon: <Zap className="h-5 w-5 text-yellow-500" />,
          priority: 3,
        })
      } else if (avgWeeklyFiber > 0 && avgWeeklyFiber < fiberGoal * 0.7) {
        newSuggestions.push({
          id: "fiber-tip",
          type: "tip",
          title: "Fiber Pro Tip",
          description: "Try adding chia seeds to smoothies or sprinkling hemp hearts on salads for an easy fiber boost.",
          icon: <Lightbulb className="h-5 w-5 text-yellow-500" />,
          priority: 4,
        })
      }

      // Meal planning suggestion if no recent plans
      if (mealPlans.length === 0) {
        newSuggestions.push({
          id: "start-planning",
          type: "tip",
          title: "Start Meal Planning",
          description: "Planning meals ahead saves time and helps you eat healthier. Create your first meal plan!",
          action: { label: "Create Plan", href: "/meal-planner" },
          icon: <ChefHat className="h-5 w-5 text-emerald-500" />,
          priority: 2,
        })
      }

      // Personalized diet tips based on preferences
      if (preferences?.dietary_preference === "vegan") {
        if (Math.random() > 0.5) {
          newSuggestions.push({
            id: "vegan-tip",
            type: "tip",
            title: "Vegan B12 Reminder",
            description: "Remember to include B12-fortified foods or supplements in your vegan diet for optimal health.",
            icon: <Leaf className="h-5 w-5 text-green-500" />,
            priority: 5,
          })
        }
      }

      // Add book recommendations (limit to 2)
      const relevantBooks = books.slice(0, 2)
      relevantBooks.forEach((book, index) => {
        newSuggestions.push({
          id: `book-${book.id}`,
          type: "book",
          title: book.title,
          description: book.description || `By ${book.author || "Unknown Author"}`,
          author: book.author || undefined,
          imageUrl: book.cover_image_url || undefined,
          action: book.purchase_url ? { label: "Get Book", href: book.purchase_url } : undefined,
          secondaryAction: book.preview_url ? { label: "Preview", href: book.preview_url } : undefined,
          icon: <BookOpen className="h-5 w-5 text-emerald-500" />,
          priority: 3 + index,
        })
      })

      // Add factsheet recommendations (limit to 2)
      const relevantFactsheets = factsheets.slice(0, 2)
      relevantFactsheets.forEach((factsheet, index) => {
        const actionHref = factsheet.file_url || factsheet.external_link || "#"
        const actionLabel = factsheet.file_url ? "Download" : factsheet.external_link ? "View" : "Learn More"
        
        newSuggestions.push({
          id: `factsheet-${factsheet.id}`,
          type: "factsheet",
          title: factsheet.title,
          description: factsheet.description || `${factsheet.category} resource`,
          imageUrl: factsheet.thumbnail_url || undefined,
          action: { label: actionLabel, href: actionHref },
          icon: <FileText className="h-5 w-5 text-teal-500" />,
          priority: 4 + index,
        })
      })

      // Sort by priority and limit
      const sortedSuggestions = newSuggestions.sort((a, b) => a.priority - b.priority).slice(0, 7)

      // If no suggestions, add default ones
      if (sortedSuggestions.length === 0) {
        sortedSuggestions.push({
          id: "explore",
          type: "tip",
          title: "Explore VitaVege",
          description: "Discover new plant-based recipes and track your nutrition journey.",
          action: { label: "Browse Recipes", href: "/meal-planner" },
          icon: <Sparkles className="h-5 w-5 text-emerald-500" />,
          priority: 1,
        })
      }

      setSuggestions(sortedSuggestions)
    } catch (error) {
      console.error("Error generating suggestions:", error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (userId) {
      generateSuggestions()
    }
  }, [userId])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-64 flex-shrink-0" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Sparkles className="h-5 w-5 text-emerald-500" />
              Smart Suggestions
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Personalized tips based on your activity
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={generateSuggestions}
            disabled={refreshing}
            className="h-8 w-8 p-0"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex gap-3 pb-2">
            {suggestions.map((suggestion) => (
              <Card
                key={suggestion.id}
                className={`flex-shrink-0 w-64 sm:w-72 ${
                  suggestion.type === "achievement"
                    ? "bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 border-amber-200 dark:border-amber-800"
                    : suggestion.type === "goal"
                    ? "bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950/30 dark:to-teal-950/30 border-green-200 dark:border-green-800"
                    : suggestion.type === "book"
                    ? "bg-gradient-to-br from-emerald-50 to-emerald-50 dark:from-emerald-950/30 dark:to-emerald-950/30 border-emerald-200 dark:border-emerald-800"
                    : suggestion.type === "factsheet"
                    ? "bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950/30 dark:to-emerald-950/30 border-teal-200 dark:border-teal-800"
                    : "hover:bg-muted/50"
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-2">
                    <div
                      className={`p-2 rounded-full ${
                        suggestion.type === "achievement"
                          ? "bg-amber-100 dark:bg-amber-900"
                          : suggestion.type === "goal"
                          ? "bg-green-100 dark:bg-green-900"
                          : suggestion.type === "book"
                          ? "bg-emerald-100 dark:bg-emerald-900"
                          : suggestion.type === "factsheet"
                          ? "bg-teal-100 dark:bg-teal-900"
                          : "bg-muted"
                      }`}
                    >
                      {suggestion.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{suggestion.title}</h4>
                      {suggestion.author && (
                        <p className="text-[10px] text-muted-foreground truncate">by {suggestion.author}</p>
                      )}
                      <Badge
                        variant="secondary"
                        className={`text-[10px] mt-1 ${
                          suggestion.type === "achievement"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                            : suggestion.type === "goal"
                            ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                            : suggestion.type === "book"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                            : suggestion.type === "factsheet"
                            ? "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300"
                            : ""
                        }`}
                      >
                        {suggestion.type === "book" ? "Book" : suggestion.type === "factsheet" ? "Resource" : suggestion.type}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-normal line-clamp-2 mb-3">
                    {suggestion.description}
                  </p>
                  <div className="flex gap-2">
                    {suggestion.action && (
                      <a 
                        href={suggestion.action.href}
                        target={suggestion.type === "book" || suggestion.type === "factsheet" ? "_blank" : undefined}
                        rel={suggestion.type === "book" || suggestion.type === "factsheet" ? "noopener noreferrer" : undefined}
                        className="flex-1"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full h-7 text-xs bg-transparent"
                        >
                          {suggestion.action.label}
                          {suggestion.type === "book" || suggestion.type === "factsheet" ? (
                            <ExternalLink className="h-3 w-3 ml-1" />
                          ) : (
                            <ArrowRight className="h-3 w-3 ml-1" />
                          )}
                        </Button>
                      </a>
                    )}
                    {suggestion.secondaryAction && (
                      <a
                        href={suggestion.secondaryAction.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                        >
                          {suggestion.secondaryAction.label}
                        </Button>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function getDateDaysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString().split("T")[0]
}

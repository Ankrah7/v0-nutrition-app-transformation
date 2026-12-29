"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import Link from "next/link"
import {
  Calendar,
  ChefHat,
  Loader2,
  RefreshCw,
  Save,
  ArrowRight,
  ArrowLeft,
  Coffee,
  Sun,
  Moon,
  Cookie,
  LogOut,
  CheckCircle,
  X,
  Shuffle,
  Check,
} from "lucide-react"
import type { MealPlanPreferences, Recipe } from "@/types/meal-planner"
import { toast } from "@/hooks/use-toast"
/*import { Header } from "@/components/ui/header"*/

const ALLERGENS_OPTIONS = ["tree nuts", "peanuts", "soy", "gluten", "sesame", "shellfish", "dairy", "eggs"]

const HEALTH_GOALS = [
  { id: "weight_loss", label: "Weight Loss", icon: "⚡" },
  { id: "muscle_gain", label: "Muscle Gain", icon: "💪" },
  { id: "heart_health", label: "Heart Health", icon: "❤️" },
  { id: "diabetes_management", label: "Diabetes Management", icon: "🩺" },
  { id: "energy_boost", label: "Energy Boost", icon: "🔋" },
  { id: "digestive_health", label: "Digestive Health", icon: "🌿" },
]

const MEAL_ICONS = {
  breakfast: Coffee,
  lunch: Sun,
  dinner: Moon,
  snacks: Cookie,
}

export default function MealPlanner() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState(1)
  const [savedPreferencesLoaded, setSavedPreferencesLoaded] = useState(false)
  const [showPreferencesNotice, setShowPreferencesNotice] = useState(false)

  const [preferences, setPreferences] = useState<MealPlanPreferences & { healthGoals?: string[] }>({
    daysCount: 7,
    mealsPerDay: ["breakfast", "lunch", "dinner"],
    allergens: [],
    dietaryPreference: "all",
    vegetarianType: null,
    healthGoals: [],
  })

  const [recommendations, setRecommendations] = useState<Record<number, Record<string, Recipe>>>({})
  const [generatingRecommendations, setGeneratingRecommendations] = useState(false) // Renamed from 'loading' for clarity
  const [savedPlans, setSavedPlans] = useState<any[]>([])
  const [planName, setPlanName] = useState("")
  const [planNotes, setPlanNotes] = useState("")
  const [loadingSavedPlans, setLoadingSavedPlans] = useState(false)
  
  // Meal swap state
  const [swapDialogOpen, setSwapDialogOpen] = useState(false)
  const [swapTarget, setSwapTarget] = useState<{ day: number; mealType: string } | null>(null)
  const [swapOptions, setSwapOptions] = useState<Recipe[]>([])
  const [loadingSwapOptions, setLoadingSwapOptions] = useState(false)
  const [swappingMeal, setSwappingMeal] = useState<string | null>(null) // "day-mealType" format

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (!authUser) {
        setLoading(false)
        return
      }

      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("username, display_name")
        .eq("id", authUser.id)
        .single()

      setUser({
        ...authUser,
        username: userProfile?.username,
        displayName: userProfile?.display_name || userProfile?.username,
      })

      const { data: userPrefs } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", authUser.id)
        .single()

      if (userPrefs) {
        setPreferences({
          daysCount: userPrefs.days_count,
          mealsPerDay: userPrefs.meals_per_day,
          allergens: userPrefs.allergens,
          dietaryPreference: userPrefs.dietary_preference,
          vegetarianType: userPrefs.vegetarian_type,
          healthGoals: userPrefs.health_goals || [],
        })
        setSavedPreferencesLoaded(true)
        setShowPreferencesNotice(true)
      }

      await fetchSavedPlans(authUser.id)
      setLoading(false)
    }

    checkAuth()
  }, [router])

  const fetchSavedPlans = async (userId: string) => {
    setLoadingSavedPlans(true)
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("saved_meal_plans")
        .select(`*, meal_plan_recipes(*, recipe(*))`) // Fetch related recipes
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      // Restructure data to match the expected format for savedPlans
      const structuredData = (data || []).map((plan: any) => {
        const recipesByDay: Record<number, Record<string, any>> = {}
        plan.meal_plan_recipes.forEach((mpr: any) => {
          if (!recipesByDay[mpr.day_number]) {
            recipesByDay[mpr.day_number] = {}
          }
          recipesByDay[mpr.day_number][mpr.meal_type] = mpr.recipe
        })

        return {
          ...plan,
          recipes: recipesByDay, // This might need further adjustment if frontend expects flat array
          days_count: plan.days_count, // Ensure these are directly available
          plan_name: plan.plan_name,
          start_date: plan.start_date,
          end_date: plan.end_date,
          allergens: plan.allergens,
          notes: plan.notes,
          dietary_preference: plan.dietary_preference,
          vegetarian_type: plan.vegetarian_type,
        }
      })

      setSavedPlans(structuredData)
    } catch (error) {
      console.error("[v0] Error fetching saved plans:", error)
    } finally {
      setLoadingSavedPlans(false)
    }
  }

  const saveUserPreferences = async () => {
    if (!user) return

    const supabase = createClient()
    const { error } = await supabase.from("user_preferences").upsert({
      user_id: user.id,
      days_count: preferences.daysCount,
      meals_per_day: preferences.mealsPerDay,
      allergens: preferences.allergens,
      dietary_preference: preferences.dietaryPreference,
      vegetarian_type: preferences.vegetarianType,
      health_goals: preferences.healthGoals || [],
    })

    if (error) console.error("[v0] Error saving preferences:", error)
  }

  const generateRecommendations = async () => {
    setGeneratingRecommendations(true)
    try {
      // Save preferences before generating
      await saveUserPreferences()

      const response = await fetch("/api/meal-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preferences),
      })
      const data = await response.json()
      setRecommendations(data.recommendations || {})
      setStep(3)
    } catch (error) {
      console.error("[v0] Error generating recommendations:", error)
    } finally {
      setGeneratingRecommendations(false)
    }
  }

  const regenerateMeal = async (day: number, mealType: string) => {
    const mealKey = `${day}-${mealType}`
    setSwappingMeal(mealKey)
    try {
      const response = await fetch(
        "/api/recipes?" +
          new URLSearchParams({
            category: mealType,
            allergens: preferences.allergens.join(","),
            dietaryPreference: preferences.dietaryPreference || "",
            vegetarianType: preferences.vegetarianType || "",
          }),
      )
      const data = await response.json()
      const recipes = data.recipes || []

      if (recipes.length > 0) {
        // Filter out the current recipe
        const currentRecipeId = recommendations[day]?.[mealType]?.id
        const availableRecipes = recipes.filter((r: Recipe) => r.id !== currentRecipeId)
        const recipesToUse = availableRecipes.length > 0 ? availableRecipes : recipes
        
        const randomIndex = Math.floor(Math.random() * recipesToUse.length)
        setRecommendations((prev) => ({
          ...prev,
          [day]: {
            ...prev[day],
            [mealType]: recipesToUse[randomIndex],
          },
        }))
        toast({
          title: "Meal swapped",
          description: `${mealType.charAt(0).toUpperCase() + mealType.slice(1)} has been updated`,
        })
      }
    } catch (error) {
      console.error("[v0] Error regenerating meal:", error)
      toast({
        title: "Error",
        description: "Failed to swap meal",
        variant: "destructive",
      })
    } finally {
      setSwappingMeal(null)
    }
  }
  
  const openSwapDialog = async (day: number, mealType: string) => {
    setSwapTarget({ day, mealType })
    setSwapDialogOpen(true)
    setLoadingSwapOptions(true)
    
    try {
      const response = await fetch(
        "/api/recipes?" +
          new URLSearchParams({
            category: mealType,
            allergens: preferences.allergens.join(","),
            dietaryPreference: preferences.dietaryPreference || "",
            vegetarianType: preferences.vegetarianType || "",
            limit: "12",
          }),
      )
      const data = await response.json()
      const recipes = data.recipes || []
      
      // Filter out the current recipe and sort by relevance
      const currentRecipeId = recommendations[day]?.[mealType]?.id
      const filteredRecipes = recipes.filter((r: Recipe) => r.id !== currentRecipeId)
      setSwapOptions(filteredRecipes)
    } catch (error) {
      console.error("[v0] Error fetching swap options:", error)
      toast({
        title: "Error",
        description: "Failed to load alternative meals",
        variant: "destructive",
      })
    } finally {
      setLoadingSwapOptions(false)
    }
  }
  
  const selectSwapOption = (recipe: Recipe) => {
    if (!swapTarget) return
    
    setRecommendations((prev) => ({
      ...prev,
      [swapTarget.day]: {
        ...prev[swapTarget.day],
        [swapTarget.mealType]: recipe,
      },
    }))
    
    setSwapDialogOpen(false)
    setSwapTarget(null)
    setSwapOptions([])
    
    toast({
      title: "Meal updated",
      description: `${swapTarget.mealType.charAt(0).toUpperCase() + swapTarget.mealType.slice(1)} changed to ${recipe.name}`,
    })
  }

  const saveMealPlan = async () => {
    if (!user) return

    setGeneratingRecommendations(true)
    try {
      const startDate = new Date()
      const endDate = new Date()
      endDate.setDate(endDate.getDate() + preferences.daysCount - 1)

      const supabase = createClient()

      const { data: mealPlan, error: mealPlanError } = await supabase
        .from("saved_meal_plans")
        .insert({
          user_id: user.id,
          plan_name: planName || `Meal Plan ${new Date().toLocaleDateString()}`,
          start_date: startDate.toISOString().split("T")[0],
          end_date: endDate.toISOString().split("T")[0],
          days_count: preferences.daysCount,
          meals_per_day: preferences.mealsPerDay,
          allergens: preferences.allergens,
          dietary_preference: preferences.dietaryPreference,
          vegetarian_type: preferences.vegetarianType,
          notes: planNotes,
        })
        .select()
        .single()

      if (mealPlanError) throw mealPlanError

      const recipesToInsert = Object.entries(recommendations).flatMap(([dayStr, meals]) => {
        const day = Number.parseInt(dayStr)
        return Object.entries(meals).map(([mealType, recipe]) => ({
          meal_plan_id: mealPlan.id,
          recipe_id: recipe.id,
          day_number: day,
          meal_type: mealType,
        }))
      })

      if (recipesToInsert.length > 0) {
        const { error: recipesError } = await supabase.from("meal_plan_recipes").insert(recipesToInsert)
        if (recipesError) throw recipesError
      }

      toast({
        title: "Success!",
        description: (
          <div>
            Your meal plan has been saved to{" "}
            <a href="/account?tab=saved-plans" className="underline font-semibold">
              Saved Meal Plans
            </a>{" "}
            in account settings.
          </div>
        ),
      })

      await fetchSavedPlans(user.id)
      setStep(1)
      setRecommendations({})
      setPlanName("")
      setPlanNotes("")
    } catch (error) {
      console.error("[v0] Error saving meal plan:", error)
      toast({
        title: "Error",
        description: "Failed to save meal plan",
        variant: "destructive",
      })
    } finally {
      setGeneratingRecommendations(false)
    }
  }

  const deleteMealPlan = async (planId: string) => {
    if (!user) return

    try {
      const supabase = createClient()
      // Delete meal plan recipes first
      await supabase.from("meal_plan_recipes").delete().eq("meal_plan_id", planId)
      // Then delete the meal plan
      await supabase.from("saved_meal_plans").delete().eq("id", planId)
      await fetchSavedPlans(user.id)
    } catch (error) {
      console.error("[v0] Error deleting meal plan:", error)
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login") // Redirect to login page
  }

  const toggleMealType = (mealType: "breakfast" | "lunch" | "dinner" | "snacks") => {
    setPreferences((prev) => ({
      ...prev,
      mealsPerDay: prev.mealsPerDay.includes(mealType)
        ? prev.mealsPerDay.filter((m) => m !== mealType)
        : [...prev.mealsPerDay, mealType],
    }))
  }

  const toggleAllergen = (allergen: string) => {
    setPreferences((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter((a) => a !== allergen)
        : [...prev.allergens, allergen],
    }))
  }

  const toggleHealthGoal = (goalId: string) => {
    setPreferences((prev) => ({
      ...prev,
      healthGoals: (prev.healthGoals || []).includes(goalId)
        ? (prev.healthGoals || []).filter((g) => g !== goalId)
        : [...(prev.healthGoals || []), goalId],
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      {/* <Header /> */}

      {showPreferencesNotice && savedPreferencesLoaded && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-200 dark:border-emerald-800">
          <div className="container mx-auto px-3 sm:px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm">
                  <span className="font-medium">Your saved preferences have been applied.</span>
                  <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400 ml-1">
                    You can adjust them below or manage them in{" "}
                    <a
                      href="/account?tab=preferences"
                      className="underline hover:text-emerald-800 dark:hover:text-emerald-200"
                    >
                      Account Settings
                    </a>
                    .
                  </span>
                </p>
              </div>
              <button
                onClick={() => setShowPreferencesNotice(false)}
                className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-200 p-1"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
          <div>
            <Link href="/">
              <Button variant="outline" className="mb-3 sm:mb-4 bg-transparent text-sm">
                ← Back
              </Button>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-emerald-800 dark:text-emerald-100 mb-1 sm:mb-2">Meal Planner</h1>
            <p className="text-sm sm:text-base text-emerald-600 dark:text-emerald-400">Personalized plant-based meal recommendations</p>
          </div>

          {user && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
              <span className="text-sm sm:text-base text-emerald-700 dark:text-emerald-300 font-medium truncate max-w-[200px] sm:max-w-none">
                Welcome,{" "}
                <span className="text-emerald-900 dark:text-emerald-100 font-bold">
                  {user.displayName || user.username || user.email?.split("@")[0]}
                </span>
              </span>
              <Button
                variant="outline"
                onClick={handleLogout}
                size="sm"
                className="text-red-600 border-red-200 bg-transparent"
              >
                <LogOut className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Logout</span>
                <span className="sm:hidden">Exit</span>
              </Button>
            </div>
          )}
        </div>

        <Card className="w-full max-w-4xl mx-auto">
          <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6">
            {step === 1 && (
              <Card>
                <CardHeader className="px-4 sm:px-6">
                  <CardTitle className="text-base sm:text-lg text-emerald-800 dark:text-emerald-100 flex items-center gap-2">
                    <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
                    Step 1: Plan Duration & Meals
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm text-muted-foreground">
                    Choose how many days and which meals to plan
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6">
                  <div>
                    <Label htmlFor="days" className="text-sm">
                      Number of Days
                    </Label>
                    <Select
                      value={preferences.daysCount.toString()}
                      onValueChange={(value) =>
                        setPreferences((prev) => ({ ...prev, daysCount: Number.parseInt(value) }))
                      }
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 14, 21, 30].map((days) => (
                          <SelectItem key={days} value={days.toString()}>
                            {days} {days === 1 ? "day" : "days"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="mb-2 sm:mb-3 block text-sm">Meals Per Day</Label>
                    <div className="grid grid-cols-2 gap-2 sm:gap-4">
                      {(["breakfast", "lunch", "dinner", "snacks"] as const).map((meal) => {
                        const Icon = MEAL_ICONS[meal]
                        return (
                          <div
                            key={meal}
                            className={`p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                              preferences.mealsPerDay.includes(meal)
                                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30"
                                : "border-border hover:border-emerald-300 dark:hover:border-emerald-700"
                            }`}
                            onClick={() => toggleMealType(meal)}
                          >
                            <div className="flex items-center gap-2">
                              <Checkbox checked={preferences.mealsPerDay.includes(meal)} className="h-4 w-4" />
                              <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <p className="mt-1 sm:mt-2 text-sm sm:text-base font-medium capitalize text-foreground">{meal}</p>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {savedPreferencesLoaded ? (
                    <Button
                      onClick={generateRecommendations}
                      disabled={generatingRecommendations || preferences.mealsPerDay.length === 0}
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                    >
                      {generatingRecommendations ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          Generate Plan <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button onClick={() => setStep(2)} className="w-full bg-emerald-600 hover:bg-emerald-700">
                      Continue <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}

                  {savedPreferencesLoaded && (
                    <Button variant="outline" onClick={() => setStep(2)} className="w-full">
                      Edit Preferences
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}

            {step === 2 && (
              <Card>
                <CardHeader className="px-4 sm:px-6">
                  <CardTitle className="text-base sm:text-lg text-emerald-800 dark:text-emerald-100 flex items-center gap-2">
                    <ChefHat className="h-4 w-4 sm:h-5 sm:w-5" />
                    Step 2: Preferences & Goals
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm text-muted-foreground">
                    Select dietary restrictions and health objectives
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6">
                  <div>
                    <Label className="text-sm">Dietary Preference</Label>
                    <Select
                      value={preferences.dietaryPreference || ""}
                      onValueChange={(value) =>
                        setPreferences((prev) => ({
                          ...prev,
                          dietaryPreference: value as any,
                          vegetarianType: value === "vegan" ? null : prev.vegetarianType,
                        }))
                      }
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select dietary preference" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All (No Restrictions)</SelectItem>
                        <SelectItem value="vegan">Vegan</SelectItem>
                        <SelectItem value="vegetarian">Vegetarian</SelectItem>
                        <SelectItem value="ovo-vegetarian">Ovo-Vegetarian</SelectItem>
                        <SelectItem value="lacto-ovo-vegetarian">Lacto-Ovo-Vegetarian</SelectItem>
                        <SelectItem value="pescetarian">Pescetarian</SelectItem>
                        <SelectItem value="flexitarian">Flexitarian</SelectItem>
                        <SelectItem value="omnivore">Omnivore</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      {"\"All\" includes meals from all diet types for maximum variety."}
                    </p>
                  </div>

                  {(preferences.dietaryPreference === "vegetarian" || preferences.dietaryPreference === "lacto-ovo-vegetarian") && (
                    <div>
                      <Label className="text-sm">Type of Vegetarian</Label>
                      <Select
                        value={preferences.vegetarianType || ""}
                        onValueChange={(value) => setPreferences((prev) => ({ ...prev, vegetarianType: value as any }))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select vegetarian type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lacto-vegetarian">Lacto-Vegetarian</SelectItem>
                          <SelectItem value="ovo-vegetarian">Ovo-Vegetarian</SelectItem>
                          <SelectItem value="lacto-ovo-vegetarian">Lacto-Ovo-Vegetarian</SelectItem>
                          <SelectItem value="pescetarian">Pescetarian</SelectItem>
                          <SelectItem value="flexitarian">Flexitarian</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                    <Label className="mb-2 sm:mb-3 block text-sm">Allergens to Avoid</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                      {ALLERGENS_OPTIONS.map((allergen) => (
                        <div
                          key={allergen}
                          className={`p-2 sm:p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            preferences.allergens.includes(allergen)
                              ? "border-red-500 bg-red-50 dark:bg-red-900/30"
                              : "border-border hover:border-red-300 dark:hover:border-red-700"
                          }`}
                          onClick={() => toggleAllergen(allergen)}
                        >
                          <div className="flex items-center gap-1 sm:gap-2">
                            <Checkbox
                              checked={preferences.allergens.includes(allergen)}
                              className="h-3 w-3 sm:h-4 sm:w-4"
                            />
                            <p className="text-xs sm:text-sm font-medium capitalize truncate text-foreground">{allergen}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="mb-2 sm:mb-3 block text-sm">Health Goals (Optional)</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                      {HEALTH_GOALS.map((goal) => (
                        <div
                          key={goal.id}
                          className={`p-2 sm:p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            (preferences.healthGoals || []).includes(goal.id)
                              ? "border-green-500 bg-green-50 dark:bg-green-900/30"
                              : "border-border hover:border-green-300 dark:hover:border-green-700"
                          }`}
                          onClick={() => toggleHealthGoal(goal.id)}
                        >
                          <div className="flex items-center gap-1 sm:gap-2">
                            <Checkbox
                              checked={(preferences.healthGoals || []).includes(goal.id)}
                              className="h-3 w-3 sm:h-4 sm:w-4"
                            />
                            <span className="text-sm">{goal.icon}</span>
                            <p className="text-xs sm:text-sm font-medium truncate text-foreground">{goal.label}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                    <Button variant="outline" onClick={() => setStep(1)} className="flex-1 order-2 sm:order-1">
                      <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button
                      onClick={generateRecommendations}
                      disabled={generatingRecommendations || preferences.mealsPerDay.length === 0}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 order-1 sm:order-2"
                    >
                      {generatingRecommendations ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          Generate <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {step === 3 && (
              <div className="space-y-4 sm:space-y-6">
                <Card>
                  <CardHeader className="px-4 sm:px-6">
                    <CardTitle className="text-base sm:text-lg text-emerald-800 dark:text-emerald-100">Your Personalized Meal Plan</CardTitle>
                    <CardDescription className="text-xs sm:text-sm text-muted-foreground">
                      {preferences.daysCount} days • {preferences.mealsPerDay.length} meals/day
                      {preferences.allergens.length > 0 && (
                        <span className="block sm:inline">
                          {" "}
                          • Avoiding: {preferences.allergens.slice(0, 2).join(", ")}
                          {preferences.allergens.length > 2 && "..."}
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                </Card>

                {Object.keys(recommendations).map((dayKey) => {
                  const day = Number.parseInt(dayKey)
                  const meals = recommendations[day]

                  return (
                    <Card key={day} className="border-emerald-200 dark:border-emerald-800">
                      <CardHeader className="px-4 sm:px-6 py-3 sm:py-4">
                        <CardTitle className="text-base sm:text-lg text-emerald-700 dark:text-emerald-300">Day {day}</CardTitle>
                      </CardHeader>
                      <CardContent className="px-4 sm:px-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                          {preferences.mealsPerDay.map((mealType) => {
                            const recipe = meals?.[mealType]
                            const Icon = MEAL_ICONS[mealType as keyof typeof MEAL_ICONS]

                            return (
                              <div key={mealType} className="border rounded-lg p-3 sm:p-4 bg-background group relative">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    <h4 className="text-sm sm:text-base font-semibold capitalize text-foreground">{mealType}</h4>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => regenerateMeal(day, mealType)}
                                      disabled={swappingMeal === `${day}-${mealType}`}
                                      className="h-8 w-8 p-0"
                                      title="Quick swap (random)"
                                    >
                                      {swappingMeal === `${day}-${mealType}` ? (
                                        <Loader2 className="h-3 w-3 animate-spin" />
                                      ) : (
                                        <RefreshCw className="h-3 w-3" />
                                      )}
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => openSwapDialog(day, mealType)}
                                      className="h-8 w-8 p-0"
                                      title="Choose from options"
                                    >
                                      <Shuffle className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>

                                {recipe ? (
                                  <div className="space-y-2">
                                    <div className="relative overflow-hidden rounded">
                                      <img
                                        src={recipe.image_url || "/placeholder.svg"}
                                        alt={recipe.name}
                                        className="w-full aspect-[4/3] object-cover"
                                      />
                                      {/* Swap overlay on hover */}
                                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Button
                                          size="sm"
                                          variant="secondary"
                                          onClick={() => openSwapDialog(day, mealType)}
                                          className="text-xs"
                                        >
                                          <Shuffle className="h-3 w-3 mr-1" />
                                          Swap Meal
                                        </Button>
                                      </div>
                                    </div>
                                    <p className="font-medium text-sm line-clamp-1 text-foreground">{recipe.name}</p>
                                    <p className="text-xs text-muted-foreground line-clamp-2">{recipe.description}</p>
                                    <div className="flex flex-wrap gap-1">
                                      {recipe.calories && (
                                        <Badge variant="secondary" className="text-xs">
                                          {recipe.calories} cal
                                        </Badge>
                                      )}
                                      {recipe.is_vegan && (
                                        <Badge variant="secondary" className="text-xs bg-emerald-100 dark:bg-emerald-900">
                                          Vegan
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="text-center py-4">
                                    <p className="text-sm text-muted-foreground mb-2">No recipe available</p>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => openSwapDialog(day, mealType)}
                                      className="text-xs"
                                    >
                                      <Shuffle className="h-3 w-3 mr-1" />
                                      Find a meal
                                    </Button>
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}

                <Card>
                  <CardHeader className="px-4 sm:px-6">
                    <CardTitle className="text-base sm:text-lg text-emerald-800">Save Your Meal Plan</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6">
                    <div>
                      <Label htmlFor="planName" className="text-sm">
                        Plan Name (Optional)
                      </Label>
                      <Input
                        id="planName"
                        value={planName}
                        onChange={(e) => setPlanName(e.target.value)}
                        placeholder="e.g., Weekly Meal Plan"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="planNotes" className="text-sm">
                        Notes (Optional)
                      </Label>
                      <Textarea
                        id="planNotes"
                        value={planNotes}
                        onChange={(e) => setPlanNotes(e.target.value)}
                        placeholder="Add any notes..."
                        className="mt-1"
                        rows={3}
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <Button variant="outline" onClick={() => setStep(2)} className="flex-1 order-2 sm:order-1">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back
                      </Button>
                      <Button
                        onClick={saveMealPlan}
                        disabled={generatingRecommendations}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 order-1 sm:order-2"
                      >
                        {generatingRecommendations ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            Save Plan
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      
      {/* Swap Meal Dialog */}
      <Dialog open={swapDialogOpen} onOpenChange={setSwapDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shuffle className="h-5 w-5 text-emerald-600" />
              Swap {swapTarget?.mealType ? swapTarget.mealType.charAt(0).toUpperCase() + swapTarget.mealType.slice(1) : "Meal"}
            </DialogTitle>
            <DialogDescription>
              Choose an alternative meal for Day {swapTarget?.day}
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh] pr-4">
            {loadingSwapOptions ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
              </div>
            ) : swapOptions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No alternative meals found.</p>
                <p className="text-sm mt-1">Try adjusting your dietary preferences.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {swapOptions.map((recipe) => (
                  <div
                    key={recipe.id}
                    className="border rounded-lg p-3 cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-all group"
                    onClick={() => selectSwapOption(recipe)}
                  >
                    <div className="flex gap-3">
                      <div className="relative w-20 h-20 flex-shrink-0">
                        <img
                          src={recipe.image_url || "/placeholder.svg"}
                          alt={recipe.name}
                          className="w-full h-full object-cover rounded"
                        />
                        <div className="absolute inset-0 bg-emerald-600/80 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                          <Check className="h-6 w-6 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm line-clamp-1 text-foreground">{recipe.name}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{recipe.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {recipe.calories && (
                            <Badge variant="secondary" className="text-xs">
                              {recipe.calories} cal
                            </Badge>
                          )}
                          {recipe.prep_time_minutes && (
                            <Badge variant="outline" className="text-xs">
                              {recipe.prep_time_minutes} min
                            </Badge>
                          )}
                          {recipe.is_vegan && (
                            <Badge variant="secondary" className="text-xs bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300">
                              Vegan
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          
          <div className="flex justify-between items-center pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                if (swapTarget) {
                  regenerateMeal(swapTarget.day, swapTarget.mealType)
                  setSwapDialogOpen(false)
                }
              }}
              className="text-sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Random Selection
            </Button>
            <Button variant="ghost" onClick={() => setSwapDialogOpen(false)}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

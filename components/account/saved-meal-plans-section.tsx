"use client"

import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import type { Database } from "@/types/supabase"
import { Trash2, Calendar, Utensils, ExternalLink, ChevronDown, ChevronUp } from "lucide-react"
import Link from "next/link"

type Recipe = Database["public"]["Tables"]["recipes"]["Row"]

type MealPlanRecipe = {
  day_number: number
  meal_type: string
  recipe: Recipe
}

type SavedMealPlan = Database["public"]["Tables"]["saved_meal_plans"]["Row"] & {
  meal_plan_recipes?: MealPlanRecipe[]
}

interface SavedMealPlansProps {
  user: User
}

export default function SavedMealPlansSection({ user }: SavedMealPlansProps) {
  const supabase = createClient()
  const [mealPlans, setMealPlans] = useState<SavedMealPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [expandedPlans, setExpandedPlans] = useState<Set<string>>(new Set())

  useEffect(() => {
    const fetchMealPlans = async () => {
      try {
        const { data, error } = await supabase
          .from("saved_meal_plans")
          .select(`
            *,
            meal_plan_recipes (
              day_number,
              meal_type,
              recipe:recipes (*)
            )
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

        if (error) throw error

        console.log("[v0] Fetched meal plans:", data)
        setMealPlans(data || [])
      } catch (error) {
        console.error("[v0] Error fetching meal plans:", error)
        toast({ title: "Error", description: "Failed to load meal plans", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }

    fetchMealPlans()
  }, [user.id, supabase])

  const handleDeleteMealPlan = async (planId: string) => {
    if (!confirm("Are you sure you want to delete this meal plan?")) return

    setDeleting(planId)
    try {
      const { error } = await supabase.from("saved_meal_plans").delete().eq("id", planId).eq("user_id", user.id)

      if (error) throw error
      setMealPlans(mealPlans.filter((p) => p.id !== planId))
      toast({ title: "Success", description: "Meal plan deleted successfully" })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete meal plan",
        variant: "destructive",
      })
    } finally {
      setDeleting(null)
    }
  }

  const toggleExpanded = (planId: string) => {
    setExpandedPlans((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(planId)) {
        newSet.delete(planId)
      } else {
        newSet.add(planId)
      }
      return newSet
    })
  }

  const groupRecipesByDay = (recipes: MealPlanRecipe[]) => {
    const grouped: Record<number, Record<string, Recipe>> = {}

    recipes.forEach((item) => {
      if (!grouped[item.day_number]) {
        grouped[item.day_number] = {}
      }
      grouped[item.day_number][item.meal_type] = item.recipe
    })

    return grouped
  }

  if (loading) {
    return <div className="text-center py-8">Loading meal plans...</div>
  }

  if (mealPlans.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Utensils className="h-12 w-12 text-green-400 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold text-green-900 mb-2">No Saved Meal Plans</h3>
        <p className="text-green-700 mb-6">You haven't saved any meal plans yet.</p>
        <Link href="/meal-planner">
          <Button className="bg-green-600 hover:bg-green-700 text-white">Create Your First Meal Plan</Button>
        </Link>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {mealPlans.map((plan) => {
        const isExpanded = expandedPlans.has(plan.id)
        const recipesByDay = plan.meal_plan_recipes ? groupRecipesByDay(plan.meal_plan_recipes) : {}
        const dayNumbers = Object.keys(recipesByDay).sort((a, b) => Number(a) - Number(b))

        return (
          <Card key={plan.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-green-900 mb-2">{plan.plan_name || "Unnamed Meal Plan"}</h3>
                <div className="space-y-2 text-sm text-green-700">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {new Date(plan.start_date).toLocaleDateString()} - {new Date(plan.end_date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4" />
                    {plan.days_count} days • {plan.meals_per_day?.join(", ")}
                  </div>
                  {plan.notes && <p className="italic text-green-600">{plan.notes}</p>}
                </div>

                {plan.meal_plan_recipes && plan.meal_plan_recipes.length > 0 && (
                  <div className="mt-4">
                    <Button
                      onClick={() => toggleExpanded(plan.id)}
                      variant="outline"
                      size="sm"
                      className="text-green-700 border-green-300 hover:bg-green-50"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4 mr-2" /> : <ChevronDown className="h-4 w-4 mr-2" />}
                      {plan.meal_plan_recipes.length} recipes
                      {isExpanded ? " (Hide)" : " (Show)"}
                    </Button>

                    {isExpanded && (
                      <div className="mt-4 space-y-4">
                        {dayNumbers.map((dayStr) => {
                          const dayNum = Number(dayStr)
                          const meals = recipesByDay[dayNum]

                          return (
                            <div key={dayNum} className="border-l-2 border-green-300 pl-4">
                              <h4 className="font-medium text-green-800 mb-2">Day {dayNum}</h4>
                              <div className="space-y-2">
                                {Object.entries(meals).map(([mealType, recipe]) => (
                                  <div key={`${dayNum}-${mealType}`} className="bg-green-50 p-3 rounded-lg">
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="flex-1">
                                        <p className="text-xs font-medium text-green-600 uppercase mb-1">{mealType}</p>
                                        <p className="font-medium text-green-900">{recipe.name}</p>
                                        {recipe.description && (
                                          <p className="text-sm text-green-700 mt-1">{recipe.description}</p>
                                        )}
                                        <div className="flex gap-3 mt-2 text-xs text-green-600">
                                          {recipe.calories && <span>{recipe.calories} cal</span>}
                                          {recipe.serving_size && <span>{recipe.serving_size}</span>}
                                        </div>
                                      </div>
                                      <div className="flex flex-col gap-2">
                                        {recipe.recipe_url && (
                                          <a
                                            href={recipe.recipe_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-xs text-green-700 hover:text-green-900 hover:underline"
                                          >
                                            Recipe <ExternalLink className="h-3 w-3" />
                                          </a>
                                        )}
                                        {recipe.order_url && (
                                          <a
                                            href={recipe.order_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-xs text-green-700 hover:text-green-900 hover:underline"
                                          >
                                            Order <ExternalLink className="h-3 w-3" />
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <Button
                onClick={() => handleDeleteMealPlan(plan.id)}
                disabled={deleting === plan.id}
                variant="outline"
                className="text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

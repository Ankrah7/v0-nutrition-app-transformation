import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

// GET: Fetch all saved meal plans
export async function GET() {
  try {
    const { data: mealPlans, error } = await supabase
      .from("saved_meal_plans")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[v0] Error fetching meal plans:", error)
      return NextResponse.json({ error: "Failed to fetch meal plans" }, { status: 500 })
    }

    // For each meal plan, fetch its recipes
    const plansWithRecipes = await Promise.all(
      (mealPlans || []).map(async (plan) => {
        const { data: planRecipes, error: recipesError } = await supabase
          .from("meal_plan_recipes")
          .select(
            `
            *,
            recipe:recipes(*)
          `,
          )
          .eq("meal_plan_id", plan.id)
          .order("day_number")
          .order("meal_type")

        if (recipesError) {
          console.error("[v0] Error fetching plan recipes:", recipesError)
        }

        return {
          ...plan,
          recipes: planRecipes || [],
        }
      }),
    )

    return NextResponse.json({ mealPlans: plansWithRecipes })
  } catch (error) {
    console.error("[v0] Unexpected error in meal plans GET:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST: Save a new meal plan
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      planName,
      startDate,
      endDate,
      daysCount,
      mealsPerDay,
      allergens,
      dietaryPreference,
      vegetarianType,
      notes,
      recipes,
    } = body

    // Insert the meal plan
    const { data: mealPlan, error: planError } = await supabase
      .from("saved_meal_plans")
      .insert({
        plan_name: planName,
        start_date: startDate,
        end_date: endDate,
        days_count: daysCount,
        meals_per_day: mealsPerDay,
        allergens: allergens || [],
        dietary_preference: dietaryPreference,
        vegetarian_type: vegetarianType,
        notes: notes,
      })
      .select()
      .single()

    if (planError) {
      console.error("[v0] Error creating meal plan:", planError)
      return NextResponse.json({ error: "Failed to create meal plan" }, { status: 500 })
    }

    // Insert the recipe associations
    if (recipes && Object.keys(recipes).length > 0) {
      const recipeInserts = []
      for (const [day, meals] of Object.entries(recipes)) {
        for (const [mealType, recipe] of Object.entries(meals as Record<string, any>)) {
          if (recipe && recipe.id) {
            recipeInserts.push({
              meal_plan_id: mealPlan.id,
              recipe_id: recipe.id,
              day_number: Number.parseInt(day),
              meal_type: mealType,
            })
          }
        }
      }

      if (recipeInserts.length > 0) {
        const { error: recipesError } = await supabase.from("meal_plan_recipes").insert(recipeInserts)

        if (recipesError) {
          console.error("[v0] Error adding recipes to meal plan:", recipesError)
        }
      }
    }

    return NextResponse.json({ mealPlan })
  } catch (error) {
    console.error("[v0] Unexpected error in meal plans POST:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE: Delete a meal plan
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const planId = searchParams.get("id")

    if (!planId) {
      return NextResponse.json({ error: "Plan ID is required" }, { status: 400 })
    }

    const { error } = await supabase.from("saved_meal_plans").delete().eq("id", planId)

    if (error) {
      console.error("[v0] Error deleting meal plan:", error)
      return NextResponse.json({ error: "Failed to delete meal plan" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Unexpected error in meal plans DELETE:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

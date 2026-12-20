import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

interface RecommendationRequest {
  daysCount: number
  mealsPerDay: string[]
  allergens: string[]
  dietaryPreference: string | null
  vegetarianType: string | null
}

// Helper to filter out allergens
function filterAllergens(recipes: any[], allergens: string[]) {
  if (allergens.length === 0) return recipes
  return recipes?.filter((recipe) => {
    return !recipe.allergens?.some((allergen: string) => 
      allergens.some(a => a.toLowerCase() === allergen.toLowerCase())
    )
  }) || []
}

// Helper to build dietary query
function applyDietaryFilters(query: any, dietaryPreference: string | null, vegetarianType: string | null) {
  if (!dietaryPreference || dietaryPreference === "all") {
    return query // No dietary restrictions
  }
  
  if (dietaryPreference === "vegan") {
    return query.eq("is_vegan", true)
  } else if (dietaryPreference === "vegetarian") {
    let q = query.eq("is_vegetarian", true)
    if (vegetarianType) {
      q = q.eq("vegetarian_type", vegetarianType)
    }
    return q
  } else if (dietaryPreference === "pescetarian" || dietaryPreference === "pescatarian") {
    return query.or("vegetarian_type.eq.pescetarian,diet_type.eq.pescetarian")
  } else if (["ovo-vegetarian", "lacto-ovo-vegetarian", "flexitarian", "omnivore"].includes(dietaryPreference)) {
    return query.eq("diet_type", dietaryPreference)
  }
  
  return query
}

export async function POST(request: NextRequest) {
  try {
    const body: RecommendationRequest = await request.json()
    const { daysCount, mealsPerDay, allergens, dietaryPreference, vegetarianType } = body

    const recommendations: Record<number, Record<string, any>> = {}
    const usedRecipeIds = new Set<string>() // Track used recipes to ensure variety

    // For each day and each meal type, get recommendations
    for (let day = 1; day <= daysCount; day++) {
      recommendations[day] = {}

      for (const mealType of mealsPerDay) {
        let filteredRecipes: any[] = []
        let usedFallback = false

        // First try: Get recipes matching dietary preference
        if (dietaryPreference && dietaryPreference !== "all") {
          const query = applyDietaryFilters(
            supabase.from("recipes").select("*").or(`category.ilike.${mealType},categories.cs.{${mealType.toLowerCase()}}`),
            dietaryPreference,
            vegetarianType
          )

          const { data: recipes, error } = await query

          if (error) {
            console.error("[v0] Error fetching recipes for recommendations:", error)
          } else {
            filteredRecipes = filterAllergens(recipes || [], allergens)
            // Filter out already used recipes for better variety
            filteredRecipes = filteredRecipes.filter(r => !usedRecipeIds.has(r.id))
          }
        }

        // Fallback: If no recipes found or "all" selected, get all recipes for this meal type
        if (filteredRecipes.length === 0) {
          usedFallback = dietaryPreference !== "all" && dietaryPreference !== null
          
          const { data: allRecipes, error } = await supabase
            .from("recipes")
            .select("*")
            .or(`category.ilike.${mealType},categories.cs.{${mealType.toLowerCase()}}`)

          if (error) {
            console.error("[v0] Error fetching fallback recipes:", error)
          } else {
            filteredRecipes = filterAllergens(allRecipes || [], allergens)
            // Filter out already used recipes
            filteredRecipes = filteredRecipes.filter(r => !usedRecipeIds.has(r.id))
            
            // If still empty after filtering used, allow reuse
            if (filteredRecipes.length === 0) {
              filteredRecipes = filterAllergens(allRecipes || [], allergens)
            }
          }
        }

        // Randomly select a recipe for variety
        if (filteredRecipes && filteredRecipes.length > 0) {
          const randomIndex = Math.floor(Math.random() * filteredRecipes.length)
          const selectedRecipe = filteredRecipes[randomIndex]
          recommendations[day][mealType] = {
            ...selectedRecipe,
            _usedFallback: usedFallback // Flag to indicate fallback was used (for UI info)
          }
          usedRecipeIds.add(selectedRecipe.id)
        }
      }
    }

    return NextResponse.json({ recommendations })
  } catch (error) {
    console.error("[v0] Unexpected error in meal recommendations API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

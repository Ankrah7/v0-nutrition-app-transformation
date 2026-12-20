import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get("category")
    const allergens = searchParams.get("allergens")?.split(",").filter(Boolean) || []
    const dietaryPreference = searchParams.get("dietaryPreference")
    const vegetarianType = searchParams.get("vegetarianType")
    const search = searchParams.get("search")
    const maxPrepTime = searchParams.get("maxPrepTime")
    const maxCalories = searchParams.get("maxCalories")
    const sortBy = searchParams.get("sortBy") || "name"

    let query = supabase.from("recipes").select("*")

    // Filter by search term
    if (search && search.trim()) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // Filter by category (check both single category and categories array)
    if (category && category !== "all") {
      query = query.or(`category.ilike.${category},categories.cs.{${category.toLowerCase()}}`)
    }

    // Filter by dietary preference
    if (dietaryPreference && dietaryPreference !== "all") {
      if (dietaryPreference === "vegan") {
        query = query.eq("is_vegan", true)
      } else if (dietaryPreference === "vegetarian") {
        query = query.eq("is_vegetarian", true)
        if (vegetarianType) {
          query = query.eq("vegetarian_type", vegetarianType)
        }
      } else if (["ovo-vegetarian", "lacto-ovo-vegetarian", "pescetarian", "flexitarian", "omnivore"].includes(dietaryPreference)) {
        query = query.eq("diet_type", dietaryPreference)
      }
    }

    // Filter by max prep time
    if (maxPrepTime) {
      query = query.lte("prep_time_minutes", parseInt(maxPrepTime))
    }

    // Filter by max calories
    if (maxCalories) {
      query = query.lte("calories", parseInt(maxCalories))
    }

    // Apply sorting
    if (sortBy === "prep_time") {
      query = query.order("prep_time_minutes", { ascending: true })
    } else if (sortBy === "calories") {
      query = query.order("calories", { ascending: true })
    } else if (sortBy === "newest") {
      query = query.order("created_at", { ascending: false })
    } else {
      query = query.order("name", { ascending: true })
    }

    let { data: recipes, error } = await query

    if (error) {
      console.error("[v0] Error fetching recipes:", error)
      return NextResponse.json({ error: "Failed to fetch recipes" }, { status: 500 })
    }

    // Filter out recipes with allergens (client-side filtering for array contains)
    let filteredRecipes = recipes?.filter((recipe) => {
      if (allergens.length === 0) return true
      return !recipe.allergens?.some((allergen: string) => 
        allergens.some(a => a.toLowerCase() === allergen.toLowerCase())
      )
    }) || []

    // Fallback: If no recipes found with dietary preference, fetch all recipes for the category
    let usedFallback = false
    if (filteredRecipes.length === 0 && dietaryPreference && dietaryPreference !== "all") {
      usedFallback = true
      let fallbackQuery = supabase.from("recipes").select("*")
      
      // Apply category filter
      if (category && category !== "all") {
        fallbackQuery = fallbackQuery.or(`category.ilike.${category},categories.cs.{${category.toLowerCase()}}`)
      }
      
      // Apply search filter
      if (search && search.trim()) {
        fallbackQuery = fallbackQuery.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
      }
      
      // Apply sorting
      if (sortBy === "prep_time") {
        fallbackQuery = fallbackQuery.order("prep_time_minutes", { ascending: true })
      } else if (sortBy === "calories") {
        fallbackQuery = fallbackQuery.order("calories", { ascending: true })
      } else if (sortBy === "newest") {
        fallbackQuery = fallbackQuery.order("created_at", { ascending: false })
      } else {
        fallbackQuery = fallbackQuery.order("name", { ascending: true })
      }

      const { data: fallbackRecipes, error: fallbackError } = await fallbackQuery

      if (!fallbackError && fallbackRecipes) {
        filteredRecipes = fallbackRecipes.filter((recipe) => {
          if (allergens.length === 0) return true
          return !recipe.allergens?.some((allergen: string) => 
            allergens.some(a => a.toLowerCase() === allergen.toLowerCase())
          )
        })
      }
    }

    // Get unique categories for filters
    const allCategories = [...new Set(recipes?.map(r => r.category).filter(Boolean) || [])]

    return NextResponse.json({ 
      recipes: filteredRecipes || [],
      categories: allCategories,
      total: filteredRecipes?.length || 0,
      usedFallback // Indicate to the client that fallback was used
    })
  } catch (error) {
    console.error("[v0] Unexpected error in recipes API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

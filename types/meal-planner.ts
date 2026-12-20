export interface Recipe {
  id: string
  name: string
  description: string | null
  category: "breakfast" | "lunch" | "dinner" | "snacks"
  calories: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  fiber_g: number | null
  is_vegan: boolean
  is_vegetarian: boolean
  vegetarian_type: "vegan" | "lacto-vegetarian" | "ovo-vegetarian" | "lacto-ovo-vegetarian" | "pescatarian" | null
  allergens: string[]
  daily_dozen_categories: string[]
  recipe_url: string | null
  order_url: string | null
  image_url: string | null
  prep_time_minutes: number | null
  serving_size: string | null
  servings: number
  created_at: string
  updated_at: string
}

export interface SavedMealPlan {
  id: string
  user_id: string | null
  plan_name: string | null
  start_date: string
  end_date: string
  days_count: number
  meals_per_day: string[]
  allergens: string[]
  dietary_preference: string | null
  vegetarian_type: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface MealPlanRecipe {
  id: string
  meal_plan_id: string
  recipe_id: string
  day_number: number
  meal_type: "breakfast" | "lunch" | "dinner" | "snacks"
  created_at: string
  recipe?: Recipe
}

export interface MealPlanPreferences {
  daysCount: number
  mealsPerDay: ("breakfast" | "lunch" | "dinner" | "snacks")[]
  allergens: string[]
  dietaryPreference: "vegan" | "vegetarian" | "pescatarian" | null
  vegetarianType: "lacto-vegetarian" | "ovo-vegetarian" | "lacto-ovo-vegetarian" | null
}

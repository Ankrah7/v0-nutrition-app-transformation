export const MEAL_SELECT =
  "id, name, category, calories, protein_g, fiber_g, prep_time_minutes, image_url, health_tags"

export const PRODUCT_SELECT =
  "id, name, brand, category, serving_size, calories, protein_g, carbs_g, fat_g, saturated_fat_g, fiber_g, sugar_g, added_sugar_g, sodium_mg, calcium_mg, iron_mg, vitamin_c_mg, vitamin_a_mcg, iodine_mcg, health_rating"

export interface MealSummary {
  id: string
  name: string
  category: string
  calories: number | null
  protein_g: number | null
  fiber_g: number | null
  prep_time_minutes: number | null
  image_url: string | null
  health_tags: string[] | null
}

export interface ProductSummary {
  id: string
  name: string
  brand: string | null
  category: string | null
  serving_size: string | null
  calories: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  saturated_fat_g: number | null
  fiber_g: number | null
  sugar_g: number | null
  added_sugar_g: number | null
  sodium_mg: number | null
  calcium_mg: number | null
  iron_mg: number | null
  vitamin_c_mg: number | null
  vitamin_a_mcg: number | null
  iodine_mcg: number | null
  health_rating: string | null
}

export interface DayMetrics {
  fiberGrams: number
  fiberGoal: number
  waterGlasses: number
  waterGoal: number
  dozenCompleted: number
  dozenTotal: number
}

export interface DailyTargets {
  calories: number
  protein: number
  fiber: number
}

export interface FilterOption {
  value: string
  label: string
}

export function formatMacro(value: number | null | undefined, unit: string, digits = 0) {
  if (value == null) return null
  const rounded = digits > 0 ? Math.round(value * 10) / 10 : Math.round(value)
  return `${rounded}${unit}`
}

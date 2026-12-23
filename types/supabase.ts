export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Ingredient {
  name: string
  quantity: string
  unit?: string
  category?: string
}

export interface GroceryItemDB {
  id: string
  name: string
  quantity: string
  category: string
  checked: boolean
  source?: string
  sourceId?: string
  sourceName?: string
  order_url?: string
}

export interface Database {
  public: {
    Tables: {
      menu_items: {
        Row: {
          id: number
          name: string
          category: string
          description: string | null
          price: string
          serving_size: string | null
          calories: string | null
          tags: string[]
          image: string | null
          in_stock: boolean
          order_link: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          name: string
          category: string
          description?: string | null
          price: string
          serving_size?: string | null
          calories?: string | null
          tags?: string[]
          image?: string | null
          in_stock?: boolean
          order_link?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          name?: string
          category?: string
          description?: string | null
          price?: string
          serving_size?: string | null
          calories?: string | null
          tags?: string[]
          image?: string | null
          in_stock?: boolean
          order_link?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      recipes: {
        Row: {
          id: string
          name: string
          description: string | null
          category: string
          calories: number | null
          protein_g: number | null
          carbs_g: number | null
          fat_g: number | null
          fiber_g: number | null
          is_vegan: boolean
          is_vegetarian: boolean
          vegetarian_type: string | null
          allergens: string[]
          daily_dozen_categories: string[]
          recipe_url: string | null
          order_url: string | null
          image_url: string | null
          prep_time_minutes: number | null
          serving_size: string | null
          servings: number
          ingredients: Ingredient[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category: string
          calories?: number | null
          protein_g?: number | null
          carbs_g?: number | null
          fat_g?: number | null
          fiber_g?: number | null
          is_vegan?: boolean
          is_vegetarian?: boolean
          vegetarian_type?: string | null
          allergens?: string[]
          daily_dozen_categories?: string[]
          recipe_url?: string | null
          order_url?: string | null
          image_url?: string | null
          prep_time_minutes?: number | null
          serving_size?: string | null
          servings?: number
          ingredients?: Ingredient[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          category?: string
          calories?: number | null
          protein_g?: number | null
          carbs_g?: number | null
          fat_g?: number | null
          fiber_g?: number | null
          is_vegan?: boolean
          is_vegetarian?: boolean
          vegetarian_type?: string | null
          allergens?: string[]
          daily_dozen_categories?: string[]
          recipe_url?: string | null
          order_url?: string | null
          image_url?: string | null
          prep_time_minutes?: number | null
          serving_size?: string | null
          servings?: number
          ingredients?: Ingredient[] | null
          created_at?: string
          updated_at?: string
        }
      }
      saved_meal_plans: {
        Row: {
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
        Insert: {
          id?: string
          user_id?: string | null
          plan_name?: string | null
          start_date: string
          end_date: string
          days_count: number
          meals_per_day: string[]
          allergens?: string[]
          dietary_preference?: string | null
          vegetarian_type?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          plan_name?: string | null
          start_date?: string
          end_date?: string
          days_count?: number
          meals_per_day?: string[]
          allergens?: string[]
          dietary_preference?: string | null
          vegetarian_type?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      meal_plan_recipes: {
        Row: {
          id: string
          meal_plan_id: string | null
          recipe_id: string | null
          day_number: number
          meal_type: string
          created_at: string
        }
        Insert: {
          id?: string
          meal_plan_id?: string | null
          recipe_id?: string | null
          day_number: number
          meal_type: string
          created_at?: string
        }
        Update: {
          id?: string
          meal_plan_id?: string | null
          recipe_id?: string | null
          day_number?: number
          meal_type?: string
          created_at?: string
        }
      }
      user_preferences: {
        Row: {
          id: string
          user_id: string
          days_count: number
          meals_per_day: string[]
          allergens: string[]
          dietary_preference: string | null
          vegetarian_type: string | null
          health_goals: string[]
          breakfast_time: string | null
          lunch_time: string | null
          dinner_time: string | null
          snack_time: string | null
          notifications_enabled: boolean
          meal_reminders_enabled: boolean
          hydration_reminders_enabled: boolean
          hydration_interval_hours: number
          daily_summary_enabled: boolean
          daily_summary_time: string | null
          push_subscription: Record<string, unknown> | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          days_count?: number
          meals_per_day?: string[]
          allergens?: string[]
          dietary_preference?: string | null
          vegetarian_type?: string | null
          health_goals?: string[]
          breakfast_time?: string | null
          lunch_time?: string | null
          dinner_time?: string | null
          snack_time?: string | null
          notifications_enabled?: boolean
          meal_reminders_enabled?: boolean
          hydration_reminders_enabled?: boolean
          hydration_interval_hours?: number
          daily_summary_enabled?: boolean
          daily_summary_time?: string | null
          push_subscription?: Record<string, unknown> | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          days_count?: number
          meals_per_day?: string[]
          allergens?: string[]
          dietary_preference?: string | null
          vegetarian_type?: string | null
          health_goals?: string[]
          breakfast_time?: string | null
          lunch_time?: string | null
          dinner_time?: string | null
          snack_time?: string | null
          notifications_enabled?: boolean
          meal_reminders_enabled?: boolean
          hydration_reminders_enabled?: boolean
          hydration_interval_hours?: number
          daily_summary_enabled?: boolean
          daily_summary_time?: string | null
          push_subscription?: Record<string, unknown> | null
          created_at?: string
          updated_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          username: string
          display_name: string | null
          avatar_url: string | null
          body_organs: string[] | null
          is_admin: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          display_name?: string | null
          avatar_url?: string | null
          body_organs?: string[] | null
          is_admin?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          display_name?: string | null
          avatar_url?: string | null
          body_organs?: string[] | null
          is_admin?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      recipe_favorites: {
        Row: {
          id: string
          user_id: string
          recipe_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          recipe_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          recipe_id?: string
          created_at?: string
        }
      }
      saved_grocery_lists: {
        Row: {
          id: string
          user_id: string
          name: string
          items: GroceryItemDB[]
          bulk_order_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name?: string
          items?: GroceryItemDB[]
          bulk_order_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          items?: GroceryItemDB[]
          bulk_order_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      daily_dozen_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          items: Record<string, number>
          total_completed: number
          total_servings: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          items?: Record<string, number>
          total_completed?: number
          total_servings?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          items?: Record<string, number>
          total_completed?: number
          total_servings?: number
          created_at?: string
          updated_at?: string
        }
      }
      fiber_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          entries: Array<{ id: string; food: string; grams: number }>
          total_grams: number
          goal_grams: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          entries?: Array<{ id: string; food: string; grams: number }>
          total_grams?: number
          goal_grams?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          entries?: Array<{ id: string; food: string; grams: number }>
          total_grams?: number
          goal_grams?: number
          created_at?: string
          updated_at?: string
        }
      }
      hydration_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          glasses: number
          goal: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          glasses?: number
          goal?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          glasses?: number
          goal?: number
          created_at?: string
          updated_at?: string
        }
      }
      nutrition_goals: {
        Row: {
          id: string
          user_id: string
          daily_calorie_goal: number
          daily_fiber_goal: number
          daily_protein_goal: number
          daily_water_glasses: number
          daily_carbs_goal: number
          daily_fat_goal: number
          daily_saturated_fat_goal: number
          daily_sodium_goal: number
          daily_calcium_goal: number
          daily_iron_goal: number
          daily_vitamin_c_goal: number
          daily_vitamin_a_goal: number
          daily_vitamin_d_goal: number
          daily_vitamin_b12_goal: number
          daily_zinc_goal: number
          daily_omega3_goal: number
          daily_iodine_goal: number
          daily_potassium_goal: number
          daily_magnesium_goal: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          daily_calorie_goal?: number
          daily_fiber_goal?: number
          daily_protein_goal?: number
          daily_water_glasses?: number
          daily_carbs_goal?: number
          daily_fat_goal?: number
          daily_saturated_fat_goal?: number
          daily_sodium_goal?: number
          daily_calcium_goal?: number
          daily_iron_goal?: number
          daily_vitamin_c_goal?: number
          daily_vitamin_a_goal?: number
          daily_vitamin_d_goal?: number
          daily_vitamin_b12_goal?: number
          daily_zinc_goal?: number
          daily_omega3_goal?: number
          daily_iodine_goal?: number
          daily_potassium_goal?: number
          daily_magnesium_goal?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          daily_calorie_goal?: number
          daily_fiber_goal?: number
          daily_protein_goal?: number
          daily_water_glasses?: number
          daily_carbs_goal?: number
          daily_fat_goal?: number
          daily_saturated_fat_goal?: number
          daily_sodium_goal?: number
          daily_calcium_goal?: number
          daily_iron_goal?: number
          daily_vitamin_c_goal?: number
          daily_vitamin_a_goal?: number
          daily_vitamin_d_goal?: number
          daily_vitamin_b12_goal?: number
          daily_zinc_goal?: number
          daily_omega3_goal?: number
          daily_iodine_goal?: number
          daily_potassium_goal?: number
          daily_magnesium_goal?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
    CompositeTypes: {}
  }
}

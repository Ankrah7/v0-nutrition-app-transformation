"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { toast } from "@/hooks/use-toast"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Flame, Beef, Apple, Scale, Droplets, Sparkles, Zap, Calendar, AlertCircle, Loader2, Plus, X, ExternalLink, Sun, Moon, Pill, MapPin, Phone, Mail, Truck, CreditCard, Home, ShoppingCart, MessageCircle } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useFirebaseNotifications } from "@/hooks/use-firebase-notifications"
import type { Database } from "@/types/supabase"

type UserPreferences = Database["public"]["Tables"]["user_preferences"]["Row"]
type NutritionGoals = Database["public"]["Tables"]["nutrition_goals"]["Row"]

interface NutritionTargets {
  calories: number
  protein: number
  carbs: number
  fat: number
  saturated_fat: number
  fiber: number
  sodium: number
  calcium: number
  iron: number
  vitamin_c: number
  vitamin_a: number
  vitamin_d: number
  vitamin_b12: number
  zinc: number
  omega3: number
  iodine: number
  potassium: number
  magnesium: number
  water_glasses: number
}

const DEFAULT_NUTRITION_TARGETS: NutritionTargets = {
  calories: 2000,
  protein: 50,
  carbs: 275,
  fat: 65,
  saturated_fat: 20,
  fiber: 30,
  sodium: 2300,
  calcium: 1000,
  iron: 18,
  vitamin_c: 90,
  vitamin_a: 900,
  vitamin_d: 20,
  vitamin_b12: 2.4,
  zinc: 11,
  omega3: 1.6,
  iodine: 150,
  potassium: 4700,
  magnesium: 420,
  water_glasses: 8,
}

const NUTRIENT_CONFIG = {
  calories: { label: "Calories", unit: "kcal", min: 1200, max: 4000, step: 50, icon: Flame, color: "text-orange-600", bgColor: "bg-orange-50" },
  protein: { label: "Protein", unit: "g", min: 20, max: 250, step: 5, icon: Beef, color: "text-purple-600", bgColor: "bg-purple-50" },
  carbs: { label: "Carbohydrates", unit: "g", min: 100, max: 500, step: 10, icon: Apple, color: "text-amber-600", bgColor: "bg-amber-50" },
  fat: { label: "Total Fat", unit: "g", min: 30, max: 150, step: 5, icon: Scale, color: "text-yellow-600", bgColor: "bg-yellow-50" },
  saturated_fat: { label: "Saturated Fat", unit: "g", min: 5, max: 40, step: 1, icon: Scale, color: "text-red-600", bgColor: "bg-red-50" },
  fiber: { label: "Fiber", unit: "g", min: 15, max: 60, step: 1, icon: Sparkles, color: "text-green-600", bgColor: "bg-green-50" },
  sodium: { label: "Sodium", unit: "mg", min: 500, max: 3500, step: 100, icon: Droplets, color: "text-blue-600", bgColor: "bg-blue-50" },
  calcium: { label: "Calcium", unit: "mg", min: 500, max: 1500, step: 50, icon: Pill, color: "text-cyan-600", bgColor: "bg-cyan-50" },
  iron: { label: "Iron", unit: "mg", min: 5, max: 30, step: 1, icon: Pill, color: "text-red-700", bgColor: "bg-red-50" },
  vitamin_c: { label: "Vitamin C", unit: "mg", min: 30, max: 200, step: 5, icon: Zap, color: "text-orange-500", bgColor: "bg-orange-50" },
  vitamin_a: { label: "Vitamin A", unit: "mcg", min: 300, max: 1500, step: 50, icon: Zap, color: "text-amber-500", bgColor: "bg-amber-50" },
  vitamin_d: { label: "Vitamin D", unit: "mcg", min: 10, max: 50, step: 5, icon: Zap, color: "text-yellow-500", bgColor: "bg-yellow-50" },
  vitamin_b12: { label: "Vitamin B12", unit: "mcg", min: 1, max: 10, step: 0.1, icon: Zap, color: "text-pink-600", bgColor: "bg-pink-50" },
  zinc: { label: "Zinc", unit: "mg", min: 5, max: 20, step: 1, icon: Pill, color: "text-slate-600", bgColor: "bg-slate-50" },
  omega3: { label: "Omega-3", unit: "g", min: 0.5, max: 5, step: 0.1, icon: Droplets, color: "text-teal-600", bgColor: "bg-teal-50" },
  iodine: { label: "Iodine", unit: "mcg", min: 50, max: 300, step: 10, icon: Pill, color: "text-indigo-600", bgColor: "bg-indigo-50" },
  potassium: { label: "Potassium", unit: "mg", min: 2000, max: 6000, step: 100, icon: Pill, color: "text-emerald-600", bgColor: "bg-emerald-50" },
  magnesium: { label: "Magnesium", unit: "mg", min: 200, max: 600, step: 10, icon: Pill, color: "text-violet-600", bgColor: "bg-violet-50" },
  water_glasses: { label: "Water (glasses)", unit: "glasses", min: 4, max: 16, step: 1, icon: Droplets, color: "text-blue-500", bgColor: "bg-blue-50" },
}

interface PreferencesSectionProps {
  user: User
}

const HEALTH_GOALS = [
  { id: "nutrition", label: "Nutrition" },
  { id: "fitness", label: "Fitness" },
  { id: "stress_management", label: "Stress Management" },
  { id: "restorative_sleep", label: "Restorative Sleep" },
  { id: "avoidance_of_risky_substances", label: "Avoidance of Risky Substances" },
  { id: "social_connection", label: "Social Connection" },
  { id: "weight_loss", label: "Weight Loss" },
  { id: "muscle_gain", label: "Muscle Gain" },
  { id: "heart_health", label: "Heart Health" },
  { id: "diabetes_management", label: "Diabetes Management" },
  { id: "energy_boost", label: "Energy Boost" },
  { id: "digestive_health", label: "Digestive Health" },
]

const BODY_ORGANS = [
  { id: "heart", label: "Heart" },
  { id: "brain", label: "Brain" },
  { id: "lungs", label: "Lungs" },
  { id: "liver", label: "Liver" },
  { id: "kidneys", label: "Kidneys" },
  { id: "digestive_system", label: "Digestive System" },
  { id: "skin", label: "Skin" },
  { id: "bones_joints", label: "Bones & Joints" },
  { id: "eyes", label: "Eyes" },
  { id: "immune_system", label: "Immune System" },
]

const ALLERGENS = ["Peanuts", "Tree nuts", "Milk", "Eggs", "Fish", "Shellfish", "Soy", "Wheat", "Sesame"]

const MEALS = ["breakfast", "lunch", "dinner", "snacks"]

const HYDRATION_INTERVALS = [
  { value: 1, label: "Every hour" },
  { value: 2, label: "Every 2 hours" },
  { value: 3, label: "Every 3 hours" },
  { value: 4, label: "Every 4 hours" },
]

export default function PreferencesSection({ user }: PreferencesSectionProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [preferences, setPreferences] = useState<UserPreferences | null>(null)
  const [customAllergen, setCustomAllergen] = useState("")
  const [nutritionTargets, setNutritionTargets] = useState<NutritionTargets>(DEFAULT_NUTRITION_TARGETS)
  const [activePrefsTab, setActivePrefsTab] = useState("general")
  const [deliveryInfo, setDeliveryInfo] = useState({
    delivery_full_name: "",
    delivery_phone: "",
    delivery_email: "",
    delivery_address: "",
    delivery_city: "",
    delivery_region: "",
    delivery_notes: "",
    preferred_payment_method: "cash_on_delivery",
    preferred_delivery_method: "delivery"
  })

  const {
    permission,
    fcmToken,
    isSupported,
    isLoading: fcmLoading,
    requestPermissionAndToken,
    sendTestNotification,
  } = useFirebaseNotifications()

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const [prefsResult, goalsResult] = await Promise.all([
          supabase.from("user_preferences").select("*").eq("user_id", user.id).single(),
          supabase.from("nutrition_goals").select("*").eq("user_id", user.id).single(),
        ])

        if (prefsResult.error && prefsResult.error.code !== "PGRST116") throw prefsResult.error
        setPreferences(prefsResult.data || createDefaultPreferences())
        
        // Load delivery info from preferences
        if (prefsResult.data) {
          setDeliveryInfo({
            delivery_full_name: (prefsResult.data as any).delivery_full_name || "",
            delivery_phone: (prefsResult.data as any).delivery_phone || "",
            delivery_email: (prefsResult.data as any).delivery_email || user.email || "",
            delivery_address: (prefsResult.data as any).delivery_address || "",
            delivery_city: (prefsResult.data as any).delivery_city || "",
            delivery_region: (prefsResult.data as any).delivery_region || "",
            delivery_notes: (prefsResult.data as any).delivery_notes || "",
            preferred_payment_method: (prefsResult.data as any).preferred_payment_method || "cash_on_delivery",
            preferred_delivery_method: (prefsResult.data as any).preferred_delivery_method || "delivery"
          })
        }

        if (goalsResult.data) {
          setNutritionTargets({
            calories: goalsResult.data.daily_calorie_goal || DEFAULT_NUTRITION_TARGETS.calories,
            protein: goalsResult.data.daily_protein_goal || DEFAULT_NUTRITION_TARGETS.protein,
            carbs: goalsResult.data.daily_carbs_goal || DEFAULT_NUTRITION_TARGETS.carbs,
            fat: goalsResult.data.daily_fat_goal || DEFAULT_NUTRITION_TARGETS.fat,
            saturated_fat: goalsResult.data.daily_saturated_fat_goal || DEFAULT_NUTRITION_TARGETS.saturated_fat,
            fiber: goalsResult.data.daily_fiber_goal || DEFAULT_NUTRITION_TARGETS.fiber,
            sodium: goalsResult.data.daily_sodium_goal || DEFAULT_NUTRITION_TARGETS.sodium,
            calcium: goalsResult.data.daily_calcium_goal || DEFAULT_NUTRITION_TARGETS.calcium,
            iron: goalsResult.data.daily_iron_goal || DEFAULT_NUTRITION_TARGETS.iron,
            vitamin_c: goalsResult.data.daily_vitamin_c_goal || DEFAULT_NUTRITION_TARGETS.vitamin_c,
            vitamin_a: goalsResult.data.daily_vitamin_a_goal || DEFAULT_NUTRITION_TARGETS.vitamin_a,
            vitamin_d: goalsResult.data.daily_vitamin_d_goal || DEFAULT_NUTRITION_TARGETS.vitamin_d,
            vitamin_b12: goalsResult.data.daily_vitamin_b12_goal || DEFAULT_NUTRITION_TARGETS.vitamin_b12,
            zinc: goalsResult.data.daily_zinc_goal || DEFAULT_NUTRITION_TARGETS.zinc,
            omega3: goalsResult.data.daily_omega3_goal || DEFAULT_NUTRITION_TARGETS.omega3,
            iodine: goalsResult.data.daily_iodine_goal || DEFAULT_NUTRITION_TARGETS.iodine,
            potassium: goalsResult.data.daily_potassium_goal || DEFAULT_NUTRITION_TARGETS.potassium,
            magnesium: goalsResult.data.daily_magnesium_goal || DEFAULT_NUTRITION_TARGETS.magnesium,
            water_glasses: goalsResult.data.daily_water_glasses || DEFAULT_NUTRITION_TARGETS.water_glasses,
          })
        }
      } catch (error) {
        console.error("[v0] Error fetching preferences:", error)
        toast({ title: "Error", description: "Failed to load preferences", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }

    fetchPreferences()
  }, [user.id, supabase])

  const createDefaultPreferences = (): Partial<UserPreferences> & { user_id: string } => ({
    user_id: user.id,
    days_count: 7,
    meals_per_day: ["breakfast", "lunch", "dinner"],
    allergens: [],
    dietary_preference: "all",
    vegetarian_type: null,
    health_goals: [],
    breakfast_time: "08:00",
    lunch_time: "12:00",
    dinner_time: "18:00",
    snack_time: "15:00",
    notifications_enabled: false,
    meal_reminders_enabled: false,
    hydration_reminders_enabled: false,
    hydration_interval_hours: 2,
    daily_summary_enabled: false,
    daily_summary_time: "20:00",
    push_subscription: null,
  })

  const handleNotificationToggle = async (enabled: boolean) => {
    if (!preferences) return

    if (enabled) {
      const token = await requestPermissionAndToken()
      if (!token) {
        return // Permission denied or error
      }
      setPreferences({
        ...preferences,
        notifications_enabled: true,
        push_subscription: { fcm_token: token, updated_at: new Date().toISOString() },
      })
    } else {
      setPreferences({ ...preferences, notifications_enabled: false })
    }
  }

  const handleHealthGoalToggle = (goal: string) => {
    if (!preferences) return
    const currentGoals = preferences.health_goals || []
    const updatedGoals = currentGoals.includes(goal) ? currentGoals.filter((g) => g !== goal) : [...currentGoals, goal]
    setPreferences({ ...preferences, health_goals: updatedGoals })
  }

  const handleAllergenToggle = (allergen: string) => {
    if (!preferences) return
    const currentAllergens = preferences.allergens || []
    const updatedAllergens = currentAllergens.includes(allergen)
      ? currentAllergens.filter((a) => a !== allergen)
      : [...currentAllergens, allergen]
    setPreferences({ ...preferences, allergens: updatedAllergens })
  }

  const handleAddCustomAllergen = () => {
    if (!preferences || !customAllergen.trim()) return
    const currentAllergens = preferences.allergens || []
    const normalizedAllergen = customAllergen.trim()

    // Check if allergen already exists (case-insensitive)
    if (currentAllergens.some((a) => a.toLowerCase() === normalizedAllergen.toLowerCase())) {
      toast({ title: "Already Added", description: "This allergen is already in your list", variant: "destructive" })
      return
    }

    setPreferences({ ...preferences, allergens: [...currentAllergens, normalizedAllergen] })
    setCustomAllergen("")
    toast({ title: "Added", description: `"${normalizedAllergen}" added to your allergens` })
  }

  const handleRemoveAllergen = (allergen: string) => {
    if (!preferences) return
    const currentAllergens = preferences.allergens || []
    setPreferences({ ...preferences, allergens: currentAllergens.filter((a) => a !== allergen) })
  }

  const handleMealToggle = (meal: string) => {
    if (!preferences) return
    const currentMeals = preferences.meals_per_day || []
    const updatedMeals = currentMeals.includes(meal) ? currentMeals.filter((m) => m !== meal) : [...currentMeals, meal]
    setPreferences({ ...preferences, meals_per_day: updatedMeals })
  }

  const handleSavePreferences = async () => {
    if (!preferences) return

    setSaving(true)
    try {
      const formatTime = (time: string | null | undefined): string | null => {
        if (!time) return null
        const parts = time.split(":")
        if (parts.length >= 2) {
          return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}:00`
        }
        return null
      }

      const pushSubscription = preferences.notifications_enabled
        ? {
            fcm_token: fcmToken || (preferences.push_subscription as any)?.fcm_token || null,
            updated_at: new Date().toISOString(),
          }
        : null

      const dataToSave = {
        user_id: user.id,
        days_count: preferences.days_count || 7,
        meals_per_day: preferences.meals_per_day || [],
        allergens: preferences.allergens || [],
        dietary_preference: preferences.dietary_preference || "all",
        vegetarian_type: preferences.vegetarian_type || null,
        health_goals: preferences.health_goals || [],
        breakfast_time: formatTime(preferences.breakfast_time),
        lunch_time: formatTime(preferences.lunch_time),
        dinner_time: formatTime(preferences.dinner_time),
        snack_time: formatTime(preferences.snack_time),
        notifications_enabled: preferences.notifications_enabled || false,
        meal_reminders_enabled: preferences.meal_reminders_enabled || false,
        hydration_reminders_enabled: preferences.hydration_reminders_enabled || false,
        hydration_interval_hours: preferences.hydration_interval_hours || 2,
        daily_summary_enabled: preferences.daily_summary_enabled || false,
        daily_summary_time: formatTime(preferences.daily_summary_time),
        push_subscription: pushSubscription,
        // Delivery preferences
        delivery_full_name: deliveryInfo.delivery_full_name || null,
        delivery_phone: deliveryInfo.delivery_phone || null,
        delivery_email: deliveryInfo.delivery_email || null,
        delivery_address: deliveryInfo.delivery_address || null,
        delivery_city: deliveryInfo.delivery_city || null,
        delivery_region: deliveryInfo.delivery_region || null,
        delivery_notes: deliveryInfo.delivery_notes || null,
        preferred_payment_method: deliveryInfo.preferred_payment_method || null,
        preferred_delivery_method: deliveryInfo.preferred_delivery_method || null,
      }

      const { error } = await supabase.from("user_preferences").upsert(dataToSave, { onConflict: "user_id" })

      if (error) {
        console.error("[v0] Save error:", error)
        throw error
      }

      toast({ title: "Success", description: "Preferences saved successfully" })

      if (preferences.notifications_enabled && pushSubscription?.fcm_token) {
        toast({
          title: "Notifications Active",
          description: "You'll receive reminders at your scheduled times",
        })
      }
    } catch (error) {
      console.error("[v0] Save error:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save preferences",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const formatTimeForDisplay = (time: string | null) => {
    if (!time) return ""
    return time.substring(0, 5)
  }

  const getCurrentFcmToken = (): string | null => {
    if (fcmToken) return fcmToken
    if (preferences?.push_subscription) {
      return (preferences.push_subscription as any)?.fcm_token || null
    }
    return null
  }

  const testServerNotification = async () => {
    if (!preferences?.notifications_enabled) {
      toast({
        title: "Enable Notifications First",
        description: "Please enable push notifications and save preferences before testing",
        variant: "destructive",
      })
      return
    }

    setTesting(true)
    try {
      await sendTestNotification()

      const response = await fetch("/api/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Server Test Successful",
          description: "Firebase Cloud Messaging is configured correctly!",
        })
      } else if (result.requiresReEnable) {
        // Token was expired and cleared - prompt user to re-enable
        toast({
          title: "Token Expired",
          description: "Your notification token has expired. Please click 'Enable Notifications' button above to refresh it, then try again.",
          variant: "destructive",
        })
        // Update local state to reflect cleared token
        setPreferences((prev) => prev ? { ...prev, push_subscription: null } : null)
      } else {
        toast({
          title: "Server Test Issue",
          description: result.error || "Check console for diagnostics",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Test error:", error)
      toast({
        title: "Test Failed",
        description: "Could not reach notification server",
        variant: "destructive",
      })
    } finally {
      setTesting(false)
    }
  }

  const isDefaultAllergen = (allergen: string) => {
    return ALLERGENS.some((a) => a.toLowerCase() === allergen.toLowerCase())
  }

  const customAllergens = (preferences?.allergens || []).filter((a) => !isDefaultAllergen(a))

  const handleNutritionTargetChange = (key: keyof NutritionTargets, value: number) => {
    setNutritionTargets(prev => ({ ...prev, [key]: value }))
  }

  const handleSaveNutritionTargets = async () => {
    setSaving(true)
    try {
      const dataToSave = {
        user_id: user.id,
        daily_calorie_goal: nutritionTargets.calories,
        daily_protein_goal: nutritionTargets.protein,
        daily_carbs_goal: nutritionTargets.carbs,
        daily_fat_goal: nutritionTargets.fat,
        daily_saturated_fat_goal: nutritionTargets.saturated_fat,
        daily_fiber_goal: nutritionTargets.fiber,
        daily_sodium_goal: nutritionTargets.sodium,
        daily_calcium_goal: nutritionTargets.calcium,
        daily_iron_goal: nutritionTargets.iron,
        daily_vitamin_c_goal: nutritionTargets.vitamin_c,
        daily_vitamin_a_goal: nutritionTargets.vitamin_a,
        daily_vitamin_d_goal: nutritionTargets.vitamin_d,
        daily_vitamin_b12_goal: nutritionTargets.vitamin_b12,
        daily_zinc_goal: nutritionTargets.zinc,
        daily_omega3_goal: nutritionTargets.omega3,
        daily_iodine_goal: nutritionTargets.iodine,
        daily_potassium_goal: nutritionTargets.potassium,
        daily_magnesium_goal: nutritionTargets.magnesium,
        daily_water_glasses: nutritionTargets.water_glasses,
      }

      const { error } = await supabase.from("nutrition_goals").upsert(dataToSave, { onConflict: "user_id" })

      if (error) throw error

      toast({ title: "Success", description: "Nutrition targets saved successfully" })
    } catch (error) {
      console.error("[v0] Save nutrition targets error:", error)
      toast({
        title: "Error",
        description: "Failed to save nutrition targets",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const resetNutritionTargetsToDefaults = () => {
    setNutritionTargets(DEFAULT_NUTRITION_TARGETS)
    toast({ title: "Reset", description: "Nutrition targets reset to defaults" })
  }

  if (loading) {
    return <div className="text-center py-8">Loading preferences...</div>
  }

  if (!preferences) {
    return <div className="text-center py-8">Failed to load preferences</div>
  }

  return (
    <div className="space-y-6">
      {/* Notifications Section */}
      <Card className="p-6 border-2 border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-amber-500 rounded-lg">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-100">Push Notifications</h3>
            <p className="text-sm text-amber-700 dark:text-amber-300">Get reminders even when the app is closed</p>
          </div>
        </div>

        {!isSupported && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-yellow-100 text-yellow-800 rounded-lg">
            <AlertCircle className="w-5 h-5" />
            <span className="text-sm">Push notifications are not supported in this browser.</span>
          </div>
        )}

        {permission === "denied" && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-red-100 text-red-800 rounded-lg">
            <AlertCircle className="w-5 h-5" />
            <span className="text-sm">Notifications are blocked. Enable them in your browser settings.</span>
          </div>
        )}

        {preferences.notifications_enabled && getCurrentFcmToken() && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-green-100 text-green-800 rounded-lg">
            <Droplets className="w-5 h-5" />
            <span className="text-sm">Push notifications are active! You'll receive reminders at scheduled times.</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Main Notification Toggle */}
          <div className="flex items-center justify-between p-4 bg-background rounded-lg shadow-sm border border-border">
            <div className="flex items-center gap-3">
              <Droplets className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="font-medium text-foreground">Enable Push Notifications</p>
                <p className="text-sm text-muted-foreground">Receive reminders on your device</p>
              </div>
            </div>
            <Switch
              checked={preferences.notifications_enabled || false}
              onCheckedChange={handleNotificationToggle}
              disabled={fcmLoading || !isSupported}
            />
          </div>

          {preferences.notifications_enabled && (
            <>
              {/* Meal Reminders */}
              <div className="flex items-center justify-between p-4 bg-background rounded-lg shadow-sm border border-border">
                <div className="flex items-center gap-3">
                  <Apple className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <div>
                    <p className="font-medium text-foreground">Meal Reminders</p>
                    <p className="text-sm text-muted-foreground">Get notified at your scheduled meal times</p>
                  </div>
                </div>
                <Switch
                  checked={preferences.meal_reminders_enabled || false}
                  onCheckedChange={(checked) => setPreferences({ ...preferences, meal_reminders_enabled: checked })}
                />
              </div>

              {/* Hydration Reminders */}
              <div className="flex items-center justify-between p-4 bg-background rounded-lg shadow-sm border border-border">
                <div className="flex items-center gap-3">
                  <Droplets className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="font-medium text-foreground">Hydration Reminders</p>
                    <p className="text-sm text-muted-foreground">Stay hydrated throughout the day (7 AM - 10 PM)</p>
                  </div>
                </div>
                <Switch
                  checked={preferences.hydration_reminders_enabled || false}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, hydration_reminders_enabled: checked })
                  }
                />
              </div>

              {preferences.hydration_reminders_enabled && (
                <div className="ml-8 p-4 bg-blue-50 dark:bg-blue-950/50 rounded-lg">
                  <label className="block text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">Reminder Frequency</label>
                  <select
                    value={preferences.hydration_interval_hours || 2}
                    onChange={(e) =>
                      setPreferences({ ...preferences, hydration_interval_hours: Number.parseInt(e.target.value) })
                    }
                    className="w-full p-2 border border-blue-200 dark:border-blue-800 rounded-lg bg-background text-foreground"
                  >
                    {HYDRATION_INTERVALS.map((interval) => (
                      <option key={interval.value} value={interval.value}>
                        {interval.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Daily Summary */}
              <div className="flex items-center justify-between p-4 bg-background rounded-lg shadow-sm border border-border">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p className="font-medium text-foreground">Daily Summary</p>
                    <p className="text-sm text-muted-foreground">Evening recap of your nutrition progress</p>
                  </div>
                </div>
                <Switch
                  checked={preferences.daily_summary_enabled || false}
                  onCheckedChange={(checked) => setPreferences({ ...preferences, daily_summary_enabled: checked })}
                />
              </div>

              {preferences.daily_summary_enabled && (
                <div className="ml-8 p-4 bg-purple-50 dark:bg-purple-950/50 rounded-lg">
                  <label className="block text-sm font-medium text-purple-900 dark:text-purple-100 mb-2">Summary Time</label>
                  <input
                    type="time"
                    value={formatTimeForDisplay(preferences.daily_summary_time)}
                    onChange={(e) => setPreferences({ ...preferences, daily_summary_time: e.target.value })}
                    className="w-full p-2 border border-purple-200 dark:border-purple-800 rounded-lg bg-background text-foreground"
                  />
                </div>
              )}

              {/* Test Notification Button */}
              <Button
                variant="outline"
                onClick={testServerNotification}
                disabled={fcmLoading || testing}
                className="w-full mt-2 border-amber-300 text-amber-700 hover:bg-amber-50 bg-transparent"
              >
                {fcmLoading || testing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Droplets className="w-4 h-4 mr-2" />
                )}
                {testing ? "Testing Server..." : "Send Test Notification"}
              </Button>
            </>
          )}
        </div>
      </Card>

      {/* Meal Times Section */}
      <Card className="p-6 border-2 border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/50 dark:to-emerald-950/50">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-500 rounded-lg">
            <Apple className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">Meal Schedule</h3>
            <p className="text-sm text-green-700 dark:text-green-300">Set your preferred meal times for reminders</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Breakfast Time */}
          <div className="p-4 bg-background rounded-lg shadow-sm border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Sun className="w-4 h-4 text-yellow-500" />
              <label className="font-medium text-foreground">Breakfast</label>
            </div>
            <input
              type="time"
              value={formatTimeForDisplay(preferences.breakfast_time)}
              onChange={(e) => setPreferences({ ...preferences, breakfast_time: e.target.value })}
              className="w-full p-2 border border-green-200 dark:border-green-800 rounded-lg bg-muted text-foreground"
            />
          </div>

          {/* Lunch Time */}
          <div className="p-4 bg-background rounded-lg shadow-sm border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Sun className="w-4 h-4 text-orange-500" />
              <label className="font-medium text-foreground">Lunch</label>
            </div>
            <input
              type="time"
              value={formatTimeForDisplay(preferences.lunch_time)}
              onChange={(e) => setPreferences({ ...preferences, lunch_time: e.target.value })}
              className="w-full p-2 border border-green-200 dark:border-green-800 rounded-lg bg-muted text-foreground"
            />
          </div>

          {/* Dinner Time */}
          <div className="p-4 bg-background rounded-lg shadow-sm border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Moon className="w-4 h-4 text-indigo-500" />
              <label className="font-medium text-foreground">Dinner</label>
            </div>
            <input
              type="time"
              value={formatTimeForDisplay(preferences.dinner_time)}
              onChange={(e) => setPreferences({ ...preferences, dinner_time: e.target.value })}
              className="w-full p-2 border border-green-200 dark:border-green-800 rounded-lg bg-muted text-foreground"
            />
          </div>

          {/* Snack Time */}
          <div className="p-4 bg-background rounded-lg shadow-sm border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Apple className="w-4 h-4 text-pink-500" />
              <label className="font-medium text-foreground">Snack</label>
            </div>
            <input
              type="time"
              value={formatTimeForDisplay(preferences.snack_time)}
              onChange={(e) => setPreferences({ ...preferences, snack_time: e.target.value })}
              className="w-full p-2 border border-green-200 dark:border-green-800 rounded-lg bg-muted text-foreground"
            />
          </div>
        </div>
      </Card>

      {/* Dietary Preferences Section */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Dietary Preferences</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Diet Type</label>
                <select
                  value={preferences.dietary_preference || "all"}
                  onChange={(e) => setPreferences({ ...preferences, dietary_preference: e.target.value })}
                  className="w-full p-2 border border-border rounded-lg bg-background text-foreground"
                >
                  <option value="all">All (No Restrictions)</option>
                  <option value="vegan">Vegan</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="ovo-vegetarian">Ovo-Vegetarian</option>
                  <option value="lacto-ovo-vegetarian">Lacto-Ovo-Vegetarian</option>
                  <option value="pescetarian">Pescetarian</option>
                  <option value="flexitarian">Flexitarian</option>
                  <option value="omnivore">Omnivore</option>
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  {"\"All\" includes recipes from all diet types, giving you the widest meal variety."}
                </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Meals Per Day</label>
            <div className="flex flex-wrap gap-2">
              {MEALS.map((meal) => (
                <Button
                  key={meal}
                  variant={preferences.meals_per_day?.includes(meal) ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleMealToggle(meal)}
                  className="capitalize bg-transparent"
                >
                  {meal}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Allergens to Avoid</label>
            <p className="text-xs text-muted-foreground mb-3">Select common allergens or add your own custom ones</p>

            {/* Default allergens */}
            <div className="flex flex-wrap gap-2 mb-4">
              {ALLERGENS.map((allergen) => (
                <Button
                  key={allergen}
                  variant={preferences.allergens?.includes(allergen) ? "destructive" : "outline"}
                  size="sm"
                  onClick={() => handleAllergenToggle(allergen)}
                >
                  {allergen}
                </Button>
              ))}
            </div>

            {/* Custom allergens display */}
            {customAllergens.length > 0 && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Your custom allergens:</p>
                <div className="flex flex-wrap gap-2">
                  {customAllergens.map((allergen) => (
                    <div
                      key={allergen}
                      className="flex items-center gap-1 bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200 px-3 py-1 rounded-full text-sm"
                    >
                      <span>{allergen}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAllergen(allergen)}
                        className="hover:bg-red-200 dark:hover:bg-red-800 rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add custom allergen input */}
            <div className="flex gap-2">
              <Input
                placeholder="Add custom allergen (e.g., Celery, Mustard)"
                value={customAllergen}
                onChange={(e) => setCustomAllergen(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleAddCustomAllergen()
                  }
                }}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleAddCustomAllergen}
                disabled={!customAllergen.trim()}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Health Goals</label>
            <p className="text-xs text-muted-foreground mb-3">Select multiple goals that match your health objectives</p>
            <div className="flex flex-wrap gap-2">
              {HEALTH_GOALS.map((goal) => {
                const isSelected = preferences.health_goals?.includes(goal.id)
                return (
                  <Button
                    key={goal.id}
                    variant="outline"
                    size="sm"
                    onClick={() => handleHealthGoalToggle(goal.id)}
                    className={
                      isSelected
                        ? "bg-green-600 hover:bg-green-700 text-white border-green-600 dark:bg-green-600 dark:hover:bg-green-700 dark:text-white dark:border-green-600"
                        : "bg-background hover:bg-muted text-foreground border-input dark:bg-background dark:hover:bg-muted dark:text-foreground"
                    }
                  >
                    {isSelected && <span className="mr-1">✓</span>}
                    {goal.label}
                  </Button>
                )
              })}
            </div>
            {preferences.health_goals && preferences.health_goals.length > 0 && (
              <p className="text-xs text-green-700 dark:text-green-400 mt-2">
                {preferences.health_goals.length} goal{preferences.health_goals.length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-foreground">Focus Body Areas</label>
            <p className="text-xs text-muted-foreground mb-3">Select body organs or systems you want to focus on for personalized recommendations</p>
            <div className="flex flex-wrap gap-2">
              {BODY_ORGANS.map((organ) => {
                const isSelected = (preferences as any).body_organs?.includes(organ.id)
                return (
                  <Button
                    key={organ.id}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const currentOrgans = (preferences as any).body_organs || []
                      const updatedOrgans = currentOrgans.includes(organ.id)
                        ? currentOrgans.filter((o: string) => o !== organ.id)
                        : [...currentOrgans, organ.id]
                      setPreferences({ ...preferences, body_organs: updatedOrgans } as any)
                    }}
                    className={
                      isSelected
                        ? "bg-purple-600 hover:bg-purple-700 text-white border-purple-600 dark:bg-purple-600 dark:hover:bg-purple-700 dark:text-white dark:border-purple-600"
                        : "bg-background hover:bg-muted text-foreground border-input dark:bg-background dark:hover:bg-muted dark:text-foreground"
                    }
                  >
                    {isSelected && <span className="mr-1">✓</span>}
                    {organ.label}
                  </Button>
                )
              })}
            </div>
            {(preferences as any).body_organs && (preferences as any).body_organs.length > 0 && (
              <p className="text-xs text-purple-700 dark:text-purple-400 mt-2">
                {(preferences as any).body_organs.length} area{(preferences as any).body_organs.length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Delivery Preferences Section */}
      <Card className="p-6 border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-500 rounded-lg">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">Delivery & Payment Preferences</h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">Save your default delivery information for faster checkout</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="delivery_full_name" className="flex items-center gap-2 text-foreground">
              <Home className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Full Name
            </Label>
            <Input
              id="delivery_full_name"
              value={deliveryInfo.delivery_full_name}
              onChange={(e) => setDeliveryInfo({ ...deliveryInfo, delivery_full_name: e.target.value })}
              placeholder="Enter your full name"
              className="bg-background"
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="delivery_phone" className="flex items-center gap-2 text-foreground">
              <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Phone Number
            </Label>
            <Input
              id="delivery_phone"
              value={deliveryInfo.delivery_phone}
              onChange={(e) => setDeliveryInfo({ ...deliveryInfo, delivery_phone: e.target.value })}
              placeholder="+233 XX XXX XXXX"
              className="bg-background"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="delivery_email" className="flex items-center gap-2 text-foreground">
              <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Email Address
            </Label>
            <Input
              id="delivery_email"
              type="email"
              value={deliveryInfo.delivery_email}
              onChange={(e) => setDeliveryInfo({ ...deliveryInfo, delivery_email: e.target.value })}
              placeholder="your@email.com"
              className="bg-background"
            />
          </div>

          {/* Region */}
          <div className="space-y-2">
            <Label htmlFor="delivery_region" className="flex items-center gap-2 text-foreground">
              <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Region
            </Label>
            <Select
              value={deliveryInfo.delivery_region}
              onValueChange={(v) => setDeliveryInfo({ ...deliveryInfo, delivery_region: v })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Greater Accra">Greater Accra</SelectItem>
                <SelectItem value="Ashanti">Ashanti</SelectItem>
                <SelectItem value="Western">Western</SelectItem>
                <SelectItem value="Eastern">Eastern</SelectItem>
                <SelectItem value="Central">Central</SelectItem>
                <SelectItem value="Northern">Northern</SelectItem>
                <SelectItem value="Volta">Volta</SelectItem>
                <SelectItem value="Upper East">Upper East</SelectItem>
                <SelectItem value="Upper West">Upper West</SelectItem>
                <SelectItem value="Bono">Bono</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* City */}
          <div className="space-y-2">
            <Label htmlFor="delivery_city" className="flex items-center gap-2 text-foreground">
              <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              City/Town
            </Label>
            <Input
              id="delivery_city"
              value={deliveryInfo.delivery_city}
              onChange={(e) => setDeliveryInfo({ ...deliveryInfo, delivery_city: e.target.value })}
              placeholder="e.g., Accra, Kumasi"
              className="bg-background"
            />
          </div>

          {/* Preferred Delivery Method */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-foreground">
              <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Preferred Delivery Method
            </Label>
            <Select
              value={deliveryInfo.preferred_delivery_method}
              onValueChange={(v) => setDeliveryInfo({ ...deliveryInfo, preferred_delivery_method: v })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="delivery">Home Delivery</SelectItem>
                <SelectItem value="pickup">Store Pickup</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Address - Full width */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="delivery_address" className="flex items-center gap-2 text-foreground">
              <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Delivery Address
            </Label>
            <Textarea
              id="delivery_address"
              value={deliveryInfo.delivery_address}
              onChange={(e) => setDeliveryInfo({ ...deliveryInfo, delivery_address: e.target.value })}
              placeholder="Enter your full delivery address (street, landmark, etc.)"
              className="bg-background min-h-[80px]"
            />
          </div>

          {/* Preferred Payment Method */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-foreground">
              <CreditCard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Preferred Payment Method
            </Label>
            <Select
              value={deliveryInfo.preferred_payment_method}
              onValueChange={(v) => setDeliveryInfo({ ...deliveryInfo, preferred_payment_method: v })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Select payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash_on_delivery">Cash on Delivery</SelectItem>
                <SelectItem value="card">Card Payment</SelectItem>
                <SelectItem value="mobile_money">Mobile Money</SelectItem>
                <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Preferred Ordering Method */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-foreground">
              <ShoppingCart className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              Preferred Ordering Method
            </Label>
            <Select
              value={deliveryInfo.preferred_ordering_method || 'cart'}
              onValueChange={(v) => setDeliveryInfo({ ...deliveryInfo, preferred_ordering_method: v })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Select ordering method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cart">Shopping Cart</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="phone">Phone Call</SelectItem>
                <SelectItem value="in_person">In-Person</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Choose your preferred way to place orders with us</p>
          </div>

          {/* Delivery Notes - Full width */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="delivery_notes" className="flex items-center gap-2 text-foreground">
              <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Delivery Notes (Optional)
            </Label>
            <Textarea
              id="delivery_notes"
              value={deliveryInfo.delivery_notes}
              onChange={(e) => setDeliveryInfo({ ...deliveryInfo, delivery_notes: e.target.value })}
              placeholder="Any special instructions for delivery (e.g., call before arrival, gate code, etc.)"
              className="bg-background min-h-[60px]"
            />
          </div>
        </div>
      </Card>

      {/* Nutrition Targets Section */}
      <Card className="p-6 border-2 border-teal-200 dark:border-teal-800 bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/50 dark:to-cyan-950/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-500 rounded-lg">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-teal-900 dark:text-teal-100">Nutrition Targets</h3>
              <p className="text-sm text-teal-700 dark:text-teal-300">Set your daily nutritional goals</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={resetNutritionTargetsToDefaults}
            className="text-xs bg-transparent"
          >
            Reset to Defaults
          </Button>
        </div>

        {/* Calculator Link */}
        <div className="flex items-center gap-2 p-3 mb-6 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg">
          <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <div className="flex-1">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Not sure what your targets should be? Use a nutrition calculator to find your personalized needs.
            </p>
          </div>
          <a
            href="https://calculator.thevegangym.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 whitespace-nowrap"
          >
            Calculate <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <Tabs defaultValue="macros" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="macros">Macros</TabsTrigger>
            <TabsTrigger value="vitamins">Vitamins</TabsTrigger>
            <TabsTrigger value="minerals">Minerals</TabsTrigger>
          </TabsList>

          <TabsContent value="macros" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["calories", "protein", "carbs", "fat", "saturated_fat", "fiber", "water_glasses"] as const).map((key) => {
                const config = NUTRIENT_CONFIG[key]
                const Icon = config.icon
                return (
                  <div key={key} className={`p-4 rounded-lg bg-muted/50 border border-border`}>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      <label className="text-sm font-medium text-foreground">{config.label}</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        value={nutritionTargets[key]}
                        onChange={(e) => handleNutritionTargetChange(key, Number(e.target.value))}
                        min={config.min}
                        max={config.max}
                        step={config.step}
                        className="w-24 bg-background"
                      />
                      <span className="text-sm text-muted-foreground">{config.unit}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="vitamins" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["vitamin_c", "vitamin_a", "vitamin_d", "vitamin_b12"] as const).map((key) => {
                const config = NUTRIENT_CONFIG[key]
                const Icon = config.icon
                return (
                  <div key={key} className={`p-4 rounded-lg bg-muted/50 border border-border`}>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      <label className="text-sm font-medium text-foreground">{config.label}</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        value={nutritionTargets[key]}
                        onChange={(e) => handleNutritionTargetChange(key, Number(e.target.value))}
                        min={config.min}
                        max={config.max}
                        step={config.step}
                        className="w-24 bg-background"
                      />
                      <span className="text-sm text-muted-foreground">{config.unit}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="minerals" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["sodium", "calcium", "iron", "zinc", "omega3", "iodine", "potassium", "magnesium"] as const).map((key) => {
                const config = NUTRIENT_CONFIG[key]
                const Icon = config.icon
                return (
                  <div key={key} className={`p-4 rounded-lg bg-muted/50 border border-border`}>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      <label className="text-sm font-medium text-foreground">{config.label}</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        value={nutritionTargets[key]}
                        onChange={(e) => handleNutritionTargetChange(key, Number(e.target.value))}
                        min={config.min}
                        max={config.max}
                        step={config.step}
                        className="w-24 bg-background"
                      />
                      <span className="text-sm text-muted-foreground">{config.unit}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </TabsContent>
        </Tabs>

        <Button onClick={handleSaveNutritionTargets} disabled={saving} className="w-full mt-6 bg-teal-600 hover:bg-teal-700">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving Targets...
            </>
          ) : (
            "Save Nutrition Targets"
          )}
        </Button>
      </Card>

      {/* Save Preferences Button */}
      <Button onClick={handleSavePreferences} disabled={saving} className="w-full" size="lg">
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Preferences"
        )}
      </Button>
    </div>
  )
}

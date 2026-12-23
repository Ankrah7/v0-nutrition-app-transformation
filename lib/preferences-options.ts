export const DIET_TYPES = [
  {
    value: "all",
    label: "All (No Restrictions)",
    description: "Show recipes from every diet type for the widest variety.",
  },
  {
    value: "vegan",
    label: "Vegan",
    description: "100% plant-based with no animal products.",
  },
  {
    value: "vegetarian",
    label: "Vegetarian",
    description: "No meat or fish.",
  },
  {
    value: "ovo-vegetarian",
    label: "Ovo-Vegetarian",
    description: "Vegetarian and includes eggs.",
  },
  {
    value: "lacto-ovo-vegetarian",
    label: "Lacto-Ovo-Vegetarian",
    description: "Vegetarian and includes dairy and eggs.",
  },
  {
    value: "pescetarian",
    label: "Pescetarian",
    description: "Vegetarian plus fish and seafood.",
  },
  {
    value: "flexitarian",
    label: "Flexitarian",
    description: "Mostly plant-based with occasional meat.",
  },
  {
    value: "omnivore",
    label: "Omnivore",
    description: "No restrictions, includes meat.",
  },
] as const

export type DietType = (typeof DIET_TYPES)[number]["value"]

export const HEALTH_GOALS = [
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
] as const

export const BODY_ORGANS = [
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
] as const

export const ALLERGENS = ["Peanuts", "Tree nuts", "Milk", "Eggs", "Fish", "Shellfish", "Soy", "Wheat", "Sesame"] as const

export const MEALS = ["breakfast", "lunch", "dinner", "snacks"] as const

export const DEFAULT_MEALS_PER_DAY = ["breakfast", "lunch", "dinner"] as const
export const DEFAULT_DAYS_COUNT = 7

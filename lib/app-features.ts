export const APP_FEATURES = [
  {
    key: "meal_planner_enabled",
    settingKey: "feature_meal_planner",
    label: "Meal Planner",
    description: "Personalized meal plans and recipe recommendations.",
    route: "/meal-planner",
    icon: "calendar",
    defaultEnabled: true,
  },
  {
    key: "daily_dozen_enabled",
    settingKey: "feature_daily_dozen",
    label: "Daily Dozen",
    description: "Track daily servings across the Daily Dozen food groups.",
    route: "/daily-dozen",
    icon: "checklist",
    defaultEnabled: true,
  },
  {
    key: "fiber_tracker_enabled",
    settingKey: "feature_fiber_tracker",
    label: "Fiber Tracker",
    description: "Log daily fiber intake and follow progress toward goals.",
    route: "/fiber-tracker",
    icon: "activity",
    defaultEnabled: true,
  },
  {
    key: "grocery_list_enabled",
    settingKey: "feature_grocery_list",
    label: "Grocery Lists",
    description: "Build and manage personalized grocery lists.",
    route: "/grocery-list",
    icon: "list",
    defaultEnabled: true,
  },
  {
    key: "grocery_store_enabled",
    settingKey: "feature_grocery_store",
    label: "Grocery Store",
    description: "Browse products and place grocery orders.",
    route: "/shop",
    icon: "store",
    defaultEnabled: false,
  },
  {
    key: "nutrition_scanner_enabled",
    settingKey: "feature_nutrition_scanner",
    label: "Nutrition Scanner",
    description: "Scan and analyze nutrition labels.",
    route: "/nutrition-scanner",
    icon: "scan",
    defaultEnabled: false,
  },
  {
    key: "substitutes_enabled",
    settingKey: "feature_substitutes",
    label: "Food Substitutes",
    description: "Find plant-based alternatives for everyday ingredients.",
    route: "/substitutes",
    icon: "swap",
    defaultEnabled: true,
  },
  {
    key: "learn_enabled",
    settingKey: "feature_learn",
    label: "Learn",
    description: "Browse nutrition articles and educational resources.",
    route: "/learn",
    icon: "book",
    defaultEnabled: true,
  },
  {
    key: "recipes_enabled",
    settingKey: "feature_recipes",
    label: "Recipes",
    description: "Explore recipes and plant-based meal ideas.",
    route: "/recipes",
    icon: "book",
    defaultEnabled: true,
  },
  {
    key: "vitavege_kitchen_enabled",
    settingKey: "feature_vitavege_kitchen",
    label: "VitaVege Kitchen",
    description: "Explore prepared meals from VitaVege Kitchen.",
    route: "/vitavege-kitchen",
    icon: "kitchen",
    defaultEnabled: true,
  },
] as const

export type AppFeatureKey = (typeof APP_FEATURES)[number]["key"]
export type AppFeatureSettings = Record<AppFeatureKey, boolean> & { updated_at?: string }

export const DEFAULT_APP_FEATURE_SETTINGS = Object.fromEntries(
  APP_FEATURES.map((feature) => [feature.key, feature.defaultEnabled]),
) as Record<AppFeatureKey, boolean>

export const APP_FEATURE_BY_ROUTE = APP_FEATURES.flatMap((feature) => {
  const paths = feature.route === "/shop" ? ["/shop"] : [feature.route]
  return paths.map((route) => ({ route, key: feature.key }))
})

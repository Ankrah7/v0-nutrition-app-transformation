"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Plus,
  Trash2,
  ShoppingCart,
  Download,
  Copy,
  Check,
  ChefHat,
  Save,
  Package,
  Truck,
  ChevronDown,
  ChevronUp,
  ListPlus,
  Leaf,
  ArrowLeft,
  Settings,
  LinkIcon,
  Clock,
  Home,
} from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import type { User } from "@supabase/supabase-js"
import type { Ingredient } from "@/types/supabase"
import { useRouter } from "next/navigation" // Import useRouter

interface AppSettings {
  grocery_store_enabled: boolean
  nutrition_scanner_enabled: boolean
}

interface GroceryItem {
  id: string
  name: string
  quantity: string
  category: string
  checked: boolean
  source?: "manual" | "meal-plan" | "recipe"
  sourceId?: string
  sourceName?: string
  order_url?: string // Add order_url field
}

interface MealPlanOption {
  id: string
  name: string
  created_at: string
  recipes?: { name: string; ingredients?: Ingredient[] }[]
}

interface RecipeOption {
  id: string
  name: string
  ingredients?: Ingredient[]
}

const defaultCategories = [
  "Beans",
  "Whole Grains",
  "Cruciferous",
  "Greens",
  "Other Vegetables",
  "Berries",
  "Other Fruits",
  "Flaxseed",
  "Nuts & Seeds",
  "Herbs & Spices",
  "Beverages",
]

const categoryColors: Record<string, string> = {
  Beans: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300",
  "Whole Grains": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
  Cruciferous: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
  Greens: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300",
  "Other Vegetables": "bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300",
  Berries: "bg-pink-100 text-pink-800 dark:bg-pink-900/50 dark:text-pink-300",
  "Other Fruits": "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300",
  Flaxseed: "bg-stone-100 text-stone-800 dark:bg-stone-900/50 dark:text-stone-300",
  "Nuts & Seeds": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
  "Herbs & Spices": "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300",
  Beverages: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
}

const exampleItems: Record<string, string[]> = {
  Beans: [
    "Black Beans",
    "Chickpeas",
    "Kidney Beans",
    "Lentils",
    "Black-Eyed Peas",
    "Pinto Beans",
    "Navy Beans",
    "Cannellini Beans",
    "Mung Beans",
    "Adzuki Beans",
    "Split Peas",
    "Edamame",
    "Lima Beans",
    "Fava Beans",
  ],
  "Whole Grains": [
    "Brown Rice",
    "Quinoa",
    "Oats",
    "Barley",
    "Buckwheat",
    "Millet",
    "Farro",
    "Bulgur",
    "Whole Wheat Bread",
    "Whole Wheat Pasta",
    "Amaranth",
    "Teff",
    "Sorghum",
    "Wild Rice",
    "Rye",
  ],
  Cruciferous: [
    "Broccoli",
    "Cauliflower",
    "Brussels Sprouts",
    "Cabbage",
    "Kale",
    "Bok Choy",
    "Arugula",
    "Radishes",
    "Turnips",
    "Watercress",
    "Collard Greens",
    "Mustard Greens",
    "Kohlrabi",
    "Horseradish",
  ],
  Greens: [
    "Spinach",
    "Romaine Lettuce",
    "Swiss Chard",
    "Beet Greens",
    "Microgreens",
    "Spring Mix",
    "Dandelion Greens",
    "Endive",
    "Escarole",
    "Butter Lettuce",
    "Red Leaf Lettuce",
    "Sorrel",
    "Mesclun",
  ],
  "Other Vegetables": [
    "Tomatoes",
    "Onions",
    "Garlic",
    "Bell Peppers",
    "Carrots",
    "Zucchini",
    "Eggplant",
    "Sweet Potatoes",
    "Mushrooms",
    "Celery",
    "Asparagus",
    "Green Beans",
    "Peas",
    "Corn",
    "Beets",
    "Squash",
    "Cucumber",
    "Artichokes",
  ],
  Berries: [
    "Blueberries",
    "Strawberries",
    "Raspberries",
    "Blackberries",
    "Cranberries",
    "Goji Berries",
    "Acai Berries",
    "Mulberries",
    "Elderberries",
    "Boysenberries",
    "Lingonberries",
    "Gooseberries",
  ],
  "Other Fruits": [
    "Apples",
    "Bananas",
    "Oranges",
    "Lemons",
    "Limes",
    "Mangoes",
    "Pineapple",
    "Grapes",
    "Watermelon",
    "Papaya",
    "Kiwi",
    "Pomegranate",
    "Figs",
    "Dates",
    "Peaches",
    "Pears",
    "Plums",
    "Cherries",
    "Avocados",
  ],
  Flaxseed: ["Ground Flaxseed", "Whole Flaxseed", "Flaxseed Oil", "Golden Flaxseed", "Brown Flaxseed", "Flaxseed Meal"],
  "Nuts & Seeds": [
    "Almonds",
    "Walnuts",
    "Cashews",
    "Peanuts",
    "Pecans",
    "Pistachios",
    "Brazil Nuts",
    "Macadamia Nuts",
    "Hazelnuts",
    "Chia Seeds",
    "Hemp Seeds",
    "Pumpkin Seeds",
    "Sunflower Seeds",
    "Sesame Seeds",
    "Pine Nuts",
    "Tahini",
    "Almond Butter",
    "Peanut Butter",
  ],
  "Herbs & Spices": [
    "Turmeric",
    "Ginger",
    "Cumin",
    "Cinnamon",
    "Paprika",
    "Oregano",
    "Basil",
    "Thyme",
    "Rosemary",
    "Parsley",
    "Cilantro",
    "Mint",
    "Dill",
    "Cayenne Pepper",
    "Black Pepper",
    "Garlic Powder",
    "Onion Powder",
    "Nutritional Yeast",
    "Coriander",
    "Cardamom",
  ],
  Beverages: [
    "Green Tea",
    "Herbal Tea",
    "Hibiscus Tea",
    "Chamomile Tea",
    "Peppermint Tea",
    "Matcha",
    "Coconut Water",
    "Almond Milk",
    "Oat Milk",
    "Soy Milk",
    "Fresh Vegetable Juice",
    "Fresh Fruit Juice",
    "Water",
    "Sparkling Water",
  ],
}

const ingredientCategories: Record<string, string> = {
  // Beans
  "black beans": "Beans",
  chickpeas: "Beans",
  "kidney beans": "Beans",
  lentils: "Beans",
  "black-eyed peas": "Beans",
  "pinto beans": "Beans",
  "navy beans": "Beans",
  edamame: "Beans",
  "lima beans": "Beans",
  "split peas": "Beans",
  // Whole Grains
  "brown rice": "Whole Grains",
  quinoa: "Whole Grains",
  oats: "Whole Grains",
  barley: "Whole Grains",
  buckwheat: "Whole Grains",
  millet: "Whole Grains",
  farro: "Whole Grains",
  bulgur: "Whole Grains",
  "whole wheat bread": "Whole Grains",
  "whole wheat pasta": "Whole Grains",
  amaranth: "Whole Grains",
  // Cruciferous
  broccoli: "Cruciferous",
  cauliflower: "Cruciferous",
  "brussels sprouts": "Cruciferous",
  cabbage: "Cruciferous",
  kale: "Cruciferous",
  "bok choy": "Cruciferous",
  arugula: "Cruciferous",
  radishes: "Cruciferous",
  turnips: "Cruciferous",
  watercress: "Cruciferous",
  "collard greens": "Cruciferous",
  // Greens
  spinach: "Greens",
  "romaine lettuce": "Greens",
  "swiss chard": "Greens",
  "beet greens": "Greens",
  microgreens: "Greens",
  "spring mix": "Greens",
  lettuce: "Greens",
  // Other Vegetables
  tomatoes: "Other Vegetables",
  onions: "Other Vegetables",
  garlic: "Other Vegetables",
  "bell peppers": "Other Vegetables",
  carrots: "Other Vegetables",
  zucchini: "Other Vegetables",
  eggplant: "Other Vegetables",
  "sweet potatoes": "Other Vegetables",
  mushrooms: "Other Vegetables",
  celery: "Other Vegetables",
  asparagus: "Other Vegetables",
  "green beans": "Other Vegetables",
  peas: "Other Vegetables",
  corn: "Other Vegetables",
  beets: "Other Vegetables",
  squash: "Other Vegetables",
  cucumber: "Other Vegetables",
  potatoes: "Other Vegetables",
  // Berries
  blueberries: "Berries",
  strawberries: "Berries",
  raspberries: "Berries",
  blackberries: "Berries",
  cranberries: "Berries",
  "goji berries": "Berries",
  // Other Fruits
  apples: "Other Fruits",
  bananas: "Other Fruits",
  oranges: "Other Fruits",
  lemons: "Other Fruits",
  limes: "Other Fruits",
  mangoes: "Other Fruits",
  pineapple: "Other Fruits",
  grapes: "Other Fruits",
  watermelon: "Other Fruits",
  papaya: "Other Fruits",
  kiwi: "Other Fruits",
  avocados: "Other Fruits",
  peaches: "Other Fruits",
  pears: "Other Fruits",
  dates: "Other Fruits",
  figs: "Other Fruits",
  // Flaxseed
  flaxseed: "Flaxseed",
  "ground flaxseed": "Flaxseed",
  "flaxseed oil": "Flaxseed",
  // Nuts & Seeds
  almonds: "Nuts & Seeds",
  walnuts: "Nuts & Seeds",
  cashews: "Nuts & Seeds",
  peanuts: "Nuts & Seeds",
  pecans: "Nuts & Seeds",
  pistachios: "Nuts & Seeds",
  "brazil nuts": "Nuts & Seeds",
  "chia seeds": "Nuts & Seeds",
  "hemp seeds": "Nuts & Seeds",
  "pumpkin seeds": "Nuts & Seeds",
  "sunflower seeds": "Nuts & Seeds",
  "sesame seeds": "Nuts & Seeds",
  tahini: "Nuts & Seeds",
  "almond butter": "Nuts & Seeds",
  "peanut butter": "Nuts & Seeds",
  // Herbs & Spices
  turmeric: "Herbs & Spices",
  ginger: "Herbs & Spices",
  cumin: "Herbs & Spices",
  cinnamon: "Herbs & Spices",
  paprika: "Herbs & Spices",
  oregano: "Herbs & Spices",
  basil: "Herbs & Spices",
  thyme: "Herbs & Spices",
  rosemary: "Herbs & Spices",
  parsley: "Herbs & Spices",
  cilantro: "Herbs & Spices",
  mint: "Herbs & Spices",
  dill: "Herbs & Spices",
  "nutritional yeast": "Herbs & Spices",
  // Beverages
  "green tea": "Beverages",
  "herbal tea": "Beverages",
  matcha: "Beverages",
  "coconut water": "Beverages",
  "almond milk": "Beverages",
  "oat milk": "Beverages",
  "soy milk": "Beverages",
}

const DEFAULT_BULK_ORDER_URL = "https://vitavegehealth.org/shop"
const DEFAULT_ITEM_ORDER_URL = "https://vitavegehealth.org/shop/product/"

function categorizeIngredient(ingredient: string): string {
  const lowerIngredient = ingredient.toLowerCase()
  for (const [key, category] of Object.entries(ingredientCategories)) {
    if (lowerIngredient.includes(key)) {
      return category
    }
  }
  return "Other"
}

export default function GroceryListPage() {
  const supabase = useMemo(() => createClient(), [])
  const { toast } = useToast()
  const router = useRouter() // Initialize useRouter

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [groceryList, setGroceryList] = useState<GroceryItem[]>([])
  const [newItem, setNewItem] = useState("")
  const [newQuantity, setNewQuantity] = useState("")
  const [selectedCategory, setSelectedCategory] = useState(defaultCategories[0])
  const [selectedItem, setSelectedItem] = useState("") // Add state for selected item from dropdown
  const [mealPlans, setMealPlans] = useState<MealPlanOption[]>([])
  const [recipes, setRecipes] = useState<RecipeOption[]>([])
  const [selectedMealPlan, setSelectedMealPlan] = useState<string>("")
  const [selectedRecipes, setSelectedRecipes] = useState<Set<string>>(new Set())
  const [generating, setGenerating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(defaultCategories))
  const [activeTab, setActiveTab] = useState("manual")
  const [bulkOrderUrl, setBulkOrderUrl] = useState(DEFAULT_BULK_ORDER_URL)
  const [showUrlSettings, setShowUrlSettings] = useState(false)
  const [listName, setListName] = useState("My Grocery List")
  const [appSettings, setAppSettings] = useState<AppSettings>({
    grocery_store_enabled: true, // Default to true until we fetch
    nutrition_scanner_enabled: false,
  })
  const [checkingSettings, setCheckingSettings] = useState(true)

  useEffect(() => {
    // Check if feature is enabled
    async function checkSettings() {
      try {
        const res = await fetch("/api/app-settings")
        if (res.ok) {
          const data = await res.json()
          setAppSettings(data)
        }
      } catch (error) {
        console.error("Error fetching app settings:", error)
      } finally {
        setCheckingSettings(false)
      }
    }
    checkSettings()
  }, [])

  useEffect(() => {
    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      console.log("[v0] User loaded in grocery list:", user?.id)

      if (user) {
        const { data: plans } = await supabase
          .from("saved_meal_plans")
          .select(`
            id, plan_name, created_at,
            meal_plan_recipes (
              recipe:recipes (name, ingredients)
            )
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

        if (plans) {
          setMealPlans(
            plans.map((p) => ({
              id: p.id,
              name: p.plan_name || "Unnamed Plan",
              created_at: p.created_at,
              recipes:
                p.meal_plan_recipes?.map((mpr: any) => ({
                  name: mpr.recipe?.name || "",
                  ingredients: mpr.recipe?.ingredients || [],
                })) || [],
            })),
          )
        }

        const { data: allRecipes } = await supabase.from("recipes").select("id, name, ingredients").order("name")

        if (allRecipes) {
          setRecipes(
            allRecipes.map((r) => ({
              id: r.id,
              name: r.name,
              ingredients: r.ingredients || [],
            })),
          )
        }
      }

      setLoading(false)
    }

    loadData()
  }, [supabase])

  const addSelectedItem = () => {
    if (!selectedItem) return

    const item: GroceryItem = {
      id: crypto.randomUUID(),
      name: selectedItem,
      quantity: newQuantity.trim() || "1",
      category: selectedCategory,
      checked: false,
      source: "manual",
    }

    setGroceryList([...groceryList, item])
    setSelectedItem("")
    setNewQuantity("")

    toast({
      title: "Item added",
      description: `${item.name} added to your grocery list`,
    })
  }

  const addItem = () => {
    if (!newItem.trim()) return

    const item: GroceryItem = {
      id: crypto.randomUUID(),
      name: newItem.trim(),
      quantity: newQuantity.trim() || "1",
      category: selectedCategory,
      checked: false,
      source: "manual",
    }

    setGroceryList([...groceryList, item])
    setNewItem("")
    setNewQuantity("")

    toast({
      title: "Item added",
      description: `${item.name} added to your grocery list`,
    })
  }

  const addExampleItem = (itemName: string, category: string) => {
    const item: GroceryItem = {
      id: crypto.randomUUID(),
      name: itemName,
      quantity: "1",
      category: category,
      checked: false,
      source: "manual",
    }

    setGroceryList([...groceryList, item])

    toast({
      title: "Item added",
      description: `${itemName} added to your grocery list`,
    })
  }

  const generateFromMealPlan = () => {
    if (!selectedMealPlan) return

    setGenerating(true)
    const plan = mealPlans.find((p) => p.id === selectedMealPlan)
    if (!plan) {
      setGenerating(false)
      return
    }

    const newItems: GroceryItem[] = []
    const addedIngredients = new Set<string>()

    console.log("[v0] Generating grocery list from meal plan:", plan.name)
    console.log("[v0] Plan recipes:", plan.recipes)

    plan.recipes?.forEach((recipe) => {
      console.log("[v0] Processing recipe:", recipe.name, "Ingredients:", recipe.ingredients)

      if (recipe.ingredients && Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0) {
        // Use actual ingredients from the recipe
        recipe.ingredients.forEach((ing: Ingredient) => {
          if (!ing || !ing.name) {
            console.log("[v0] Skipping invalid ingredient:", ing)
            return
          }

          const ingredientName = ing.name.trim()
          const ingredientCategory = ing.category || categorizeIngredient(ingredientName)
          const key = `${ingredientName.toLowerCase()}-${ingredientCategory}`

          if (!addedIngredients.has(key)) {
            addedIngredients.add(key)
            newItems.push({
              id: crypto.randomUUID(),
              name: ingredientName,
              quantity: ing.quantity || "1",
              category: ingredientCategory,
              checked: false,
              source: "meal-plan",
              sourceId: plan.id,
              sourceName: plan.name,
            })
            console.log("[v0] Added ingredient:", ingredientName)
          }
        })
      } else {
        console.log("[v0] No ingredients found for recipe, using fallback")
        const baseName = recipe.name.toLowerCase()

        // Default base ingredients for any recipe
        const baseIngredients = [
          { name: "Extra Virgin Olive Oil", category: "Pantry" },
          { name: "Garlic", category: "Other Vegetables" },
          { name: "Onion", category: "Other Vegetables" },
          { name: "Sea Salt", category: "Herbs & Spices" },
          { name: "Black Pepper", category: "Herbs & Spices" },
        ]

        // Add recipe-specific ingredients based on keywords
        if (baseName.includes("salad")) {
          baseIngredients.push(
            { name: "Mixed Greens", category: "Greens" },
            { name: "Cherry Tomatoes", category: "Other Vegetables" },
            { name: "Cucumber", category: "Other Vegetables" },
            { name: "Lemon", category: "Other Fruits" },
          )
        } else if (baseName.includes("soup") || baseName.includes("stew")) {
          baseIngredients.push(
            { name: "Vegetable Broth", category: "Pantry" },
            { name: "Carrots", category: "Other Vegetables" },
            { name: "Celery", category: "Other Vegetables" },
          )
        } else if (baseName.includes("smoothie")) {
          baseIngredients.push(
            { name: "Banana", category: "Other Fruits" },
            { name: "Berries", category: "Berries" },
            { name: "Almond Milk", category: "Beverages" },
            { name: "Ground Flaxseed", category: "Flaxseed" },
          )
        } else if (baseName.includes("rice") || baseName.includes("grain")) {
          baseIngredients.push(
            { name: "Brown Rice", category: "Whole Grains" },
            { name: "Bell Peppers", category: "Other Vegetables" },
          )
        } else if (baseName.includes("bean") || baseName.includes("lentil")) {
          baseIngredients.push(
            { name: "Black Beans", category: "Beans" },
            { name: "Cumin", category: "Herbs & Spices" },
          )
        }

        baseIngredients.forEach((ing) => {
          const key = `${ing.name.toLowerCase()}-${ing.category}`
          if (!addedIngredients.has(key)) {
            addedIngredients.add(key)
            newItems.push({
              id: crypto.randomUUID(),
              name: ing.name,
              quantity: "1",
              category: ing.category,
              checked: false,
              source: "meal-plan",
              sourceId: plan.id,
              sourceName: plan.name,
            })
          }
        })
      }
    })

    console.log("[v0] Total items generated:", newItems.length)

    setGroceryList([...groceryList, ...newItems])
    setGenerating(false)
    setSelectedMealPlan("")

    toast({
      title: "Grocery list generated",
      description: `Added ${newItems.length} items from "${plan.name}"`,
    })
  }

  const generateFromRecipes = () => {
    if (selectedRecipes.size === 0) return

    setGenerating(true)
    const newItems: GroceryItem[] = []
    const addedIngredients = new Set<string>()

    selectedRecipes.forEach((recipeId) => {
      const recipe = recipes.find((r) => r.id === recipeId)
      if (!recipe) return

      if (recipe.ingredients && Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0) {
        // Use actual ingredients from the recipe
        recipe.ingredients.forEach((ing: Ingredient) => {
          const key = `${ing.name.toLowerCase()}-${ing.category || categorizeIngredient(ing.name)}`
          if (!addedIngredients.has(key)) {
            addedIngredients.add(key)
            newItems.push({
              id: crypto.randomUUID(),
              name: ing.name,
              quantity: ing.quantity || "1",
              category: ing.category || categorizeIngredient(ing.name),
              checked: false,
              source: "recipe",
              sourceId: recipe.id,
              sourceName: recipe.name,
            })
          }
        })
      } else {
        // Fallback: Add basic ingredients
        const baseIngredients = [
          { name: "Olive Oil", category: "Pantry" },
          { name: "Garlic", category: "Other Vegetables" },
          { name: "Onion", category: "Other Vegetables" },
        ]

        baseIngredients.forEach((ing) => {
          const key = `${ing.name.toLowerCase()}-${ing.category}`
          if (!addedIngredients.has(key)) {
            addedIngredients.add(key)
            newItems.push({
              id: crypto.randomUUID(),
              name: ing.name,
              quantity: "1",
              category: ing.category,
              checked: false,
              source: "recipe",
              sourceId: recipe.id,
              sourceName: recipe.name,
            })
          }
        })
      }
    })

    setGroceryList([...groceryList, ...newItems])
    setGenerating(false)
    setSelectedRecipes(new Set())

    toast({
      title: "Grocery list generated",
      description: `Added ${newItems.length} items from ${selectedRecipes.size} recipes`,
    })
  }

  const toggleItem = (id: string) => {
    setGroceryList(groceryList.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)))
  }

  const removeItem = (id: string) => {
    setGroceryList(groceryList.filter((item) => item.id !== id))
  }

  const clearChecked = () => {
    setGroceryList(groceryList.filter((item) => !item.checked))
    toast({
      title: "Cleared",
      description: "Checked items have been removed",
    })
  }

  const clearAll = () => {
    setGroceryList([])
    toast({
      title: "Cleared",
      description: "All items have been removed",
    })
  }

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(category)) {
      newExpanded.delete(category)
    } else {
      newExpanded.add(category)
    }
    setExpandedCategories(newExpanded)
  }

  const copyToClipboard = () => {
    const text = groceryList
      .map((item) => `${item.checked ? "✓" : "○"} ${item.name} (${item.quantity}) - ${item.category}`)
      .join("\n")

    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)

    toast({
      title: "Copied",
      description: "Grocery list copied to clipboard",
    })
  }

  const exportList = () => {
    const text =
      `Grocery List - ${new Date().toLocaleDateString()}\n${"=".repeat(40)}\n\n` +
      defaultCategories
        .map((category) => {
          const items = groceryList.filter((item) => item.category === category)
          if (items.length === 0) return ""
          return `${category}:\n${items.map((item) => `  ${item.checked ? "✓" : "○"} ${item.name} (${item.quantity})`).join("\n")}\n`
        })
        .filter(Boolean)
        .join("\n")

    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `grocery-list-${new Date().toISOString().split("T")[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)

    toast({
      title: "Exported",
      description: "Grocery list downloaded as text file",
    })
  }

  const updateItemOrderUrl = (id: string, url: string) => {
    setGroceryList(groceryList.map((item) => (item.id === id ? { ...item, order_url: url } : item)))
  }

  const orderAllItems = () => {
    const itemNames = groceryList
      .filter((item) => !item.checked)
      .map((item) => encodeURIComponent(`${item.name}:${item.quantity}`))
      .join(",")

    const orderUrl = `${bulkOrderUrl}${itemNames}`
    window.open(orderUrl, "_blank")

    toast({
      title: "Opening order page",
      description: "Redirecting to external store for bulk ordering",
    })
  }

  const orderItem = (item: GroceryItem) => {
    const itemUrl = item.order_url || `${DEFAULT_ITEM_ORDER_URL}${encodeURIComponent(item.name)}`
    window.open(itemUrl, "_blank")

    toast({
      title: "Opening order page",
      description: `Redirecting to order ${item.name}`,
    })
  }

  const saveToAccount = async () => {
    console.log("[v0] saveToAccount called")

    // Get fresh user state
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser()
    console.log("[v0] Fresh user check:", currentUser?.id)

    if (!currentUser) {
      console.log("[v0] No user - redirecting to login")
      toast({
        title: "Sign in required",
        description: "Please sign in to save your grocery list",
        variant: "destructive",
      })
      router.push("/auth/login?redirect=/grocery-list")
      return
    }

    if (groceryList.length === 0) {
      console.log("[v0] Empty grocery list")
      toast({
        title: "Empty list",
        description: "Add items to your grocery list before saving",
        variant: "destructive",
      })
      return
    }

    setSaving(true)
    console.log("[v0] Starting save to Supabase...")

    try {
      // Ensure items are serializable JSON
      const itemsToSave = groceryList.map((item) => ({
        id: String(item.id),
        name: String(item.name),
        quantity: String(item.quantity),
        category: String(item.category),
        checked: Boolean(item.checked),
        source: item.source || "manual",
        sourceId: item.sourceId || null,
        sourceName: item.sourceName || null,
        order_url: item.order_url || null,
      }))

      console.log("[v0] Items to save:", JSON.stringify(itemsToSave, null, 2))
      console.log("[v0] List name:", listName || "My Grocery List")
      console.log("[v0] User ID:", currentUser.id)

      const insertData = {
        user_id: currentUser.id,
        name: listName || "My Grocery List",
        items: itemsToSave,
        bulk_order_url: bulkOrderUrl || null,
      }

      console.log("[v0] Insert data:", JSON.stringify(insertData, null, 2))

      const { data, error } = await supabase.from("saved_grocery_lists").insert(insertData).select().single()

      console.log("[v0] Supabase response data:", data)
      if (error) {
        console.error("[v0] Supabase error:", error)
        console.error("[v0] Error message:", error.message)
        console.error("[v0] Error details:", error.details)
        console.error("[v0] Error hint:", error.hint)
        throw error
      }

      toast({
        title: "Grocery list saved!",
        description: "Your grocery list has been saved to your account.",
      })

      // Show a follow-up prompt to view in account
      setTimeout(() => {
        toast({
          title: "View saved list",
          description: "Go to Account > Grocery to view your saved list",
          action: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/account?tab=grocery")}
              className="bg-green-600 hover:bg-green-700 text-white border-0"
            >
              View Now
            </Button>
          ),
        })
      }, 1500)
    } catch (error: any) {
      console.error("[v0] Save error:", error)
      toast({
        title: "Failed to save",
        description: error?.message || "Please try again later",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const groupedItems = groceryList.reduce(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = []
      }
      acc[item.category].push(item)
      return acc
    },
    {} as Record<string, GroceryItem[]>,
  )

  if (loading || checkingSettings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-background dark:via-background dark:to-background pb-24">
        <div className="container-responsive py-6 sm:py-8">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 rounded-2xl" />
            </div>
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  // Show Coming Soon page if feature is disabled
  if (!appSettings.grocery_store_enabled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-background dark:via-background dark:to-background pb-24">
        <div className="container-responsive py-6 sm:py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full blur-2xl opacity-30 animate-pulse"></div>
              <div className="relative p-8 bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30 rounded-full">
                <ShoppingCart className="h-16 w-16 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            
            <Badge className="mb-4 px-4 py-2 text-sm bg-gradient-to-r from-orange-500 to-amber-500 text-white border-0">
              <Clock className="h-4 w-4 mr-2" />
              Coming Soon
            </Badge>
            
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Grocery List Feature
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-md mb-8">
              We're working hard to bring you an amazing grocery list experience. 
              Stay tuned for updates!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/">
                <Button className="btn-primary">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <Link href="/meal-planner">
                <Button variant="outline" className="bg-transparent">
                  <Leaf className="h-4 w-4 mr-2" />
                  Try Meal Planner
                </Button>
              </Link>
            </div>
            
            <Card className="mt-12 max-w-lg border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-2">What to expect:</h3>
                <ul className="text-sm text-muted-foreground space-y-2 text-left">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    Create and manage grocery lists from your meal plans
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    Organize items by category for easier shopping
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    Order ingredients directly from partner stores
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-background dark:via-background dark:to-background pb-24">
      <div className="container-responsive py-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-green-600 hover:text-green-700 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold gradient-text flex items-center gap-2">
                <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8" />
                Grocery List
              </h1>
              <p className="text-green-600 dark:text-green-400 text-sm sm:text-base">
                Add groceries or generate them from meal plans and recipes
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="bg-green-600 text-white hover:bg-green-700">
              <Link href="/shop">
                <ShoppingCart className="h-4 w-4 mr-1" />
                Shop Groceries
              </Link>
            </Button>
          {groceryList.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowUrlSettings(!showUrlSettings)}
                className="text-xs sm:text-sm bg-transparent"
              >
                <Settings className="h-4 w-4 mr-1" />
                Order Links
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={copyToClipboard}
                className="text-xs sm:text-sm bg-transparent"
              >
                {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button variant="outline" size="sm" onClick={exportList} className="text-xs sm:text-sm bg-transparent">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={saveToAccount}
                disabled={saving}
                className="text-xs sm:text-sm bg-transparent"
              >
                <Save className="h-4 w-4 mr-1" />
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          )}
          </div>
        </div>

        {showUrlSettings && (
          <Card className="mb-6 border-green-100 dark:border-green-900">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <LinkIcon className="h-4 w-4" />
                Order Link Settings
              </CardTitle>
              <CardDescription>Configure external store links for ordering groceries</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">List Name</label>
                <Input
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  placeholder="My Grocery List"
                  className="max-w-md"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Bulk Order URL (for ordering all items)</label>
                <Input
                  value={bulkOrderUrl}
                  onChange={(e) => setBulkOrderUrl(e.target.value)}
                  placeholder="https://example-store.com/cart?items="
                  className="max-w-lg"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Item names and quantities will be appended to this URL when ordering all items
                </p>
              </div>
              <div className="pt-2 border-t">
                <p className="text-sm text-muted-foreground">
                  Individual item order URLs can be set by clicking the link icon next to each item in the list below.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Add Items Tabs */}
            <Card className="border-green-100 dark:border-green-900 shadow-soft">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg sm:text-xl text-green-800 dark:text-green-200">Add Items</CardTitle>
                <CardDescription>Add items manually or generate from your meal plans and recipes</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-3 mb-4">
                    <TabsTrigger value="manual" className="text-xs sm:text-sm">
                      <Plus className="h-4 w-4 mr-1 hidden sm:inline" />
                      Manual
                    </TabsTrigger>
                    <TabsTrigger value="meal-plan" className="text-xs sm:text-sm">
                      <ChefHat className="h-4 w-4 mr-1 hidden sm:inline" />
                      Meal Plan
                    </TabsTrigger>
                    <TabsTrigger value="recipes" className="text-xs sm:text-sm">
                      <ListPlus className="h-4 w-4 mr-1 hidden sm:inline" />
                      Recipes
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="manual" className="space-y-4">
                    <div className="space-y-4">
                      {/* Category and Item Dropdown Selection */}
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="flex-1">
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label>
                            <select
                              value={selectedCategory}
                              onChange={(e) => {
                                setSelectedCategory(e.target.value)
                                setSelectedItem("")
                              }}
                              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
                            >
                              {defaultCategories.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex-1">
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Select Item</label>
                            <select
                              value={selectedItem}
                              onChange={(e) => setSelectedItem(e.target.value)}
                              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm"
                            >
                              <option value="">Choose an item...</option>
                              {exampleItems[selectedCategory]?.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="flex-1 sm:max-w-[120px]">
                            <label className="text-xs font-medium text-muted-foreground mb-1 block">Quantity</label>
                            <Input
                              placeholder="1"
                              value={newQuantity}
                              onChange={(e) => setNewQuantity(e.target.value)}
                              className="w-full"
                            />
                          </div>
                          <div className="flex items-end">
                            <Button
                              onClick={addSelectedItem}
                              className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                              disabled={!selectedItem}
                            >
                              <Plus className="h-4 w-4 mr-2" />
                              Add to List
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">Or add custom item</span>
                        </div>
                      </div>

                      {/* Custom Item Entry */}
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Input
                          placeholder="Custom item name"
                          value={newItem}
                          onChange={(e) => setNewItem(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && addItem()}
                          className="flex-1"
                        />
                        <Input
                          placeholder="Qty"
                          value={newQuantity}
                          onChange={(e) => setNewQuantity(e.target.value)}
                          className="w-full sm:w-20"
                        />
                        <select
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className="px-3 py-2 rounded-md border border-input bg-background text-sm"
                        >
                          {defaultCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <Button
                          onClick={addItem}
                          className="bg-green-600 hover:bg-green-700"
                          disabled={!newItem.trim()}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Quick Add Badges */}
                      <div className="space-y-3">
                        <p className="text-sm text-muted-foreground">Quick add from {selectedCategory}:</p>
                        <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
                          {exampleItems[selectedCategory]?.map((item) => (
                            <Badge
                              key={item}
                              variant="outline"
                              className="cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/50 text-xs"
                              onClick={() => addExampleItem(item, selectedCategory)}
                            >
                              + {item}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="meal-plan" className="space-y-4">
                    {!user ? (
                      <div className="text-center py-8">
                        <ChefHat className="h-12 w-12 mx-auto text-green-300 mb-3" />
                        <p className="text-muted-foreground mb-4">Sign in to access your saved meal plans</p>
                        <Link href="/auth/login">
                          <Button className="bg-green-600 hover:bg-green-700">Sign In</Button>
                        </Link>
                      </div>
                    ) : mealPlans.length === 0 ? (
                      <div className="text-center py-8">
                        <ChefHat className="h-12 w-12 mx-auto text-green-300 mb-3" />
                        <p className="text-muted-foreground mb-4">No saved meal plans yet</p>
                        <Link href="/meal-planner">
                          <Button className="bg-green-600 hover:bg-green-700">Create Meal Plan</Button>
                        </Link>
                      </div>
                    ) : (
                      <>
                        <select
                          value={selectedMealPlan}
                          onChange={(e) => setSelectedMealPlan(e.target.value)}
                          className="w-full px-3 py-2 rounded-md border border-input bg-background"
                        >
                          <option value="">Select a meal plan...</option>
                          {mealPlans.map((plan) => (
                            <option key={plan.id} value={plan.id}>
                              {plan.name} ({new Date(plan.created_at).toLocaleDateString()})
                            </option>
                          ))}
                        </select>
                        <Button
                          onClick={generateFromMealPlan}
                          disabled={!selectedMealPlan || generating}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          {generating ? "Generating..." : "Generate Grocery List"}
                        </Button>
                      </>
                    )}
                  </TabsContent>

                  <TabsContent value="recipes" className="space-y-4">
                    {!user ? (
                      <div className="text-center py-8">
                        <Leaf className="h-12 w-12 mx-auto text-green-300 mb-3" />
                        <p className="text-muted-foreground mb-4">Sign in to access recipes</p>
                        <Link href="/auth/login">
                          <Button className="bg-green-600 hover:bg-green-700">Sign In</Button>
                        </Link>
                      </div>
                    ) : recipes.length === 0 ? (
                      <div className="text-center py-8">
                        <Leaf className="h-12 w-12 mx-auto text-green-300 mb-3" />
                        <p className="text-muted-foreground">No recipes available</p>
                      </div>
                    ) : (
                      <>
                        <div className="max-h-48 overflow-y-auto space-y-2 border rounded-lg p-2">
                          {recipes.map((recipe) => (
                            <label
                              key={recipe.id}
                              className="flex items-center gap-2 p-2 rounded hover:bg-green-50 dark:hover:bg-green-950/50 cursor-pointer"
                            >
                              <Checkbox
                                checked={selectedRecipes.has(recipe.id)}
                                onCheckedChange={(checked) => {
                                  const newSelected = new Set(selectedRecipes)
                                  if (checked) {
                                    newSelected.add(recipe.id)
                                  } else {
                                    newSelected.delete(recipe.id)
                                  }
                                  setSelectedRecipes(newSelected)
                                }}
                              />
                              <span className="text-sm">{recipe.name}</span>
                              {recipe.ingredients && recipe.ingredients.length > 0 && (
                                <Badge variant="outline" className="ml-auto text-xs">
                                  {recipe.ingredients.length} ingredients
                                </Badge>
                              )}
                            </label>
                          ))}
                        </div>
                        <Button
                          onClick={generateFromRecipes}
                          disabled={selectedRecipes.size === 0 || generating}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          {generating ? "Generating..." : `Add from ${selectedRecipes.size} Recipe(s)`}
                        </Button>
                      </>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Grocery List */}
            <Card className="border-green-100 dark:border-green-900 shadow-soft">
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <CardTitle className="text-lg sm:text-xl text-green-800 dark:text-green-200">
                    Your Grocery List ({groceryList.length} items)
                  </CardTitle>
                  {groceryList.length > 0 && (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={clearChecked} className="text-xs">
                        Clear Checked
                      </Button>
                      <Button variant="ghost" size="sm" onClick={clearAll} className="text-xs text-red-600">
                        Clear All
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {groceryList.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="h-16 w-16 mx-auto text-green-200 dark:text-green-800 mb-4" />
                    <p className="text-muted-foreground">Your grocery list is empty</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Add items manually or generate from your meal plans
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {defaultCategories.map((category) => {
                      const items = groupedItems[category]
                      if (!items || items.length === 0) return null

                      const isExpanded = expandedCategories.has(category)

                      return (
                        <div key={category} className="border rounded-lg overflow-hidden">
                          <button
                            onClick={() => toggleCategory(category)}
                            className="w-full flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/50 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <Badge className={categoryColors[category]}>{category}</Badge>
                              <span className="text-sm text-muted-foreground">({items.length})</span>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="divide-y">
                              {items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-3 p-3 hover:bg-green-50/50 dark:hover:bg-green-950/30"
                                >
                                  <Checkbox checked={item.checked} onCheckedChange={() => toggleItem(item.id)} />
                                  <div className="flex-1 min-w-0">
                                    <p
                                      className={`text-sm font-medium ${item.checked ? "line-through text-muted-foreground" : ""}`}
                                    >
                                      {item.name}
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                      <span>{item.quantity}</span>
                                      {item.sourceName && (
                                        <>
                                          <span>•</span>
                                          <span>From: {item.sourceName}</span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        const url = prompt(
                                          "Enter order URL for this item:",
                                          item.order_url || DEFAULT_ITEM_ORDER_URL + encodeURIComponent(item.name),
                                        )
                                        if (url !== null) {
                                          updateItemOrderUrl(item.id, url)
                                        }
                                      }}
                                      className="h-8 w-8 p-0 text-muted-foreground hover:text-green-600"
                                      title="Set order link"
                                    >
                                      <LinkIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => orderItem(item)}
                                      className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-100"
                                      title="Order this item"
                                    >
                                      <Truck className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => removeItem(item.id)}
                                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-100"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Order & Delivery Card */}
            {groceryList.length > 0 && (
              <Card className="border-green-100 dark:border-green-900 shadow-soft bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/50 dark:to-emerald-950/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-green-800 dark:text-green-200 flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Order & Delivery
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    <p className="mb-2">{groceryList.filter((i) => !i.checked).length} items ready to order</p>
                  </div>
                  <Button
                    onClick={orderAllItems}
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={groceryList.filter((i) => !i.checked).length === 0}
                  >
                    <Truck className="h-4 w-4 mr-2" />
                    Order All Items
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    Opens external store with all unchecked items
                  </p>
                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground">
                      Click the <Truck className="h-3 w-3 inline" /> icon next to individual items to order them
                      separately.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Summary Card */}
            <Card className="border-green-100 dark:border-green-900 shadow-soft">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-green-800 dark:text-green-200">Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Items:</span>
                    <span className="font-medium">{groceryList.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Checked:</span>
                    <span className="font-medium">{groceryList.filter((i) => i.checked).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Remaining:</span>
                    <span className="font-medium">{groceryList.filter((i) => !i.checked).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Categories:</span>
                    <span className="font-medium">{new Set(groceryList.map((i) => i.category)).size}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tips Card */}
            <Card className="border-green-100 dark:border-green-900 shadow-soft">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-green-800 dark:text-green-200 flex items-center gap-2">
                  <Leaf className="h-5 w-5" />
                  Shopping Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>• Shop the perimeter of the store for fresh produce</p>
                <p>• Buy seasonal produce for better prices and nutrition</p>
                <p>• Check for sales on staple items like grains and legumes</p>
                <p>• Bring reusable bags for an eco-friendly shopping trip</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

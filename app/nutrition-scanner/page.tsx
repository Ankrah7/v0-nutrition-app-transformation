"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Camera, Scan, ArrowRight, AlertTriangle, CheckCircle, XCircle, Heart, Shield, Zap, Target, Brain, Bone, Eye, MinusCircle as Muscle, Activity, Droplets, BookOpen, Settings, ExternalLink, Loader2, Search, Edit3, Clock, TrendingUp, Home, Leaf, BarChart3, Sparkles } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { createClient } from "@/lib/supabase/client"

interface AppSettings {
  grocery_store_enabled: boolean
  nutrition_scanner_enabled: boolean
}

interface NutritionData {
  energy: number
  protein: number
  totalFat: number
  saturatedFat: number
  transFat: number
  addedSugars: number
  sodium: number
  fiber: number
  calcium: number
  iron?: number
  vitaminC?: number
  vitaminA?: number
  iodine?: number
  servingSize: string
  productName: string
}

interface DailyValues {
  energy: number
  protein: number
  totalFat: number
  saturatedFat: number
  addedSugars: number
  sodium: number
  fiber: number
  calcium: number
  iron: number
  vitaminC: number
  vitaminA: number
  iodine: number // Add this line
}

// Daily Reference Values for Ghanaian Children (multiple age groups)
const dailyValues1to3: DailyValues = {
  energy: 1000, // kcal
  protein: 13, // g
  totalFat: 35, // g
  saturatedFat: 12, // g
  addedSugars: 25, // g (limited for toddlers)
  sodium: 800, // mg
  fiber: 10, // g
  calcium: 500, // mg
  iron: 7, // mg
  vitaminC: 15, // mg
  vitaminA: 300, // mcg
  iodine: 90, // mcg
}

const dailyValues4to8: DailyValues = {
  energy: 1700, // kcal
  protein: 24, // g
  totalFat: 60, // g
  saturatedFat: 19, // g
  addedSugars: 42.5, // g
  sodium: 1400, // mg
  fiber: 15, // g
  calcium: 700, // mg
  iron: 10, // mg
  vitaminC: 25, // mg
  vitaminA: 400, // mcg
  iodine: 120, // mcg
}

const dailyValues9to11: DailyValues = {
  energy: 2000, // kcal
  protein: 50, // g
  totalFat: 70, // g
  saturatedFat: 20, // g
  addedSugars: 50, // g
  sodium: 2000, // mg
  fiber: 17, // g
  calcium: 1000, // mg
  iron: 8, // mg
  vitaminC: 45, // mg
  vitaminA: 600, // mcg
  iodine: 120, // mcg
}

const dailyValues12to18: DailyValues = {
  energy: 2200, // kcal
  protein: 52, // g
  totalFat: 75, // g
  saturatedFat: 22, // g
  addedSugars: 55, // g
  sodium: 2300, // mg
  fiber: 20, // g
  calcium: 1200, // mg
  iron: 15, // mg (higher for adolescents, especially girls)
  vitaminC: 65, // mg
  vitaminA: 900, // mcg
  iodine: 150, // mcg
}

// Nutrient information database
const nutrientInfo = {
  energy: {
    name: "Energy (Calories)",
    icon: <Activity className="h-5 w-5" />,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    benefits: [
      "Provides fuel for daily activities and growth",
      "Supports brain function and concentration",
      "Powers physical activities and sports",
      "Essential for proper organ function",
    ],
    deficiencyRisks: [
      "Fatigue and low energy levels",
      "Poor concentration and mood",
      "Stunted growth in children",
      "Weakened immune system",
    ],
    excessRisks: [
      "Weight gain and obesity",
      "Increased risk of diabetes",
      "Higher chance of heart disease",
      "Reduced physical activity tolerance",
    ],
    goodSources: ["Whole grains", "Fruits", "Vegetables", "Legumes", "Nuts and seeds"],
  },
  protein: {
    name: "Protein",
    icon: <Muscle className="h-5 w-5" />,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    benefits: [
      "Builds and repairs muscles and tissues",
      "Supports immune system function",
      "Helps maintain healthy hair, skin, and nails",
      "Essential for growth during childhood and adolescence",
      "Provides satiety and helps control appetite",
    ],
    deficiencyRisks: [
      "Muscle weakness and loss",
      "Slow wound healing",
      "Frequent infections",
      "Hair loss and skin problems",
      "Stunted growth in children",
    ],
    excessRisks: [
      "Kidney strain (in those with kidney issues)",
      "Dehydration if not drinking enough water",
      "Potential nutrient imbalances",
    ],
    goodSources: ["Beans and lentils", "Quinoa", "Nuts and seeds", "Tofu and tempeh", "Whole grains"],
  },
  fiber: {
    name: "Dietary Fiber",
    icon: <Droplets className="h-5 w-5" />,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    benefits: [
      "Promotes healthy digestion and regular bowel movements",
      "Helps control blood sugar levels",
      "Lowers cholesterol levels",
      "Supports healthy weight management",
      "Feeds beneficial gut bacteria",
      "May reduce risk of heart disease and diabetes",
    ],
    deficiencyRisks: [
      "Constipation and digestive issues",
      "Higher cholesterol levels",
      "Blood sugar spikes",
      "Increased hunger and overeating",
      "Poor gut health",
    ],
    excessRisks: [
      "Digestive discomfort if increased too quickly",
      "Gas and bloating",
      "Potential nutrient malabsorption",
    ],
    goodSources: ["Vegetables", "Fruits", "Whole grains", "Beans and lentils", "Nuts and seeds"],
  },
  calcium: {
    name: "Calcium",
    icon: <Bone className="h-5 w-5" />,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    benefits: [
      "Builds and maintains strong bones and teeth",
      "Essential for muscle function and nerve transmission",
      "Supports blood clotting",
      "May help regulate blood pressure",
      "Critical during growth periods",
    ],
    deficiencyRisks: [
      "Weak bones and increased fracture risk",
      "Dental problems and tooth decay",
      "Muscle cramps and spasms",
      "Stunted growth in children",
      "Osteoporosis risk later in life",
    ],
    excessRisks: [
      "Kidney stones (rare from food sources)",
      "Interference with iron and zinc absorption",
      "Constipation",
    ],
    goodSources: ["Dark leafy greens", "Fortified plant milks", "Tofu", "Almonds", "Sesame seeds/tahini"],
  },
  iron: {
    name: "Iron",
    icon: <Heart className="h-5 w-5" />,
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    benefits: [
      "Essential for oxygen transport in blood",
      "Supports energy production and metabolism",
      "Important for brain development and function",
      "Boosts immune system function",
      "Critical during growth spurts",
    ],
    deficiencyRisks: [
      "Iron deficiency anemia",
      "Fatigue and weakness",
      "Poor concentration and memory",
      "Pale skin and brittle nails",
      "Frequent infections",
      "Restless leg syndrome",
    ],
    excessRisks: ["Nausea and stomach upset", "Constipation", "Iron overload (rare)"],
    goodSources: ["Dark leafy greens", "Lentils and beans", "Fortified cereals", "Pumpkin seeds", "Dried fruits"],
  },
  vitaminC: {
    name: "Vitamin C",
    icon: <Shield className="h-5 w-5" />,
    color: "text-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    benefits: [
      "Powerful antioxidant that protects cells",
      "Boosts immune system function",
      "Helps iron absorption from plant foods",
      "Supports collagen production for healthy skin",
      "Aids in wound healing",
      "May reduce duration of common colds",
    ],
    deficiencyRisks: [
      "Frequent colds and infections",
      "Slow wound healing",
      "Dry, rough skin",
      "Easy bruising",
      "Fatigue and irritability",
      "Scurvy (severe deficiency)",
    ],
    excessRisks: ["Digestive upset (rare from food)", "Kidney stones (very high doses)"],
    goodSources: ["Citrus fruits", "Berries", "Bell peppers", "Broccoli", "Tomatoes", "Leafy greens"],
  },
  vitaminA: {
    name: "Vitamin A",
    icon: <Eye className="h-5 w-5" />,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    benefits: [
      "Essential for healthy vision and eye development",
      "Supports immune system function",
      "Important for skin health and cell growth",
      "Aids in reproduction and development",
      "Helps maintain healthy mucous membranes",
    ],
    deficiencyRisks: [
      "Night blindness and vision problems",
      "Frequent infections",
      "Dry, rough skin",
      "Slow growth in children",
      "Poor wound healing",
    ],
    excessRisks: ["Nausea and dizziness (from supplements)", "Skin changes (rare)"],
    goodSources: ["Orange vegetables", "Dark leafy greens", "Sweet potatoes", "Carrots", "Mangoes"],
  },
  saturatedFat: {
    name: "Saturated Fat",
    icon: <AlertTriangle className="h-5 w-5" />,
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    benefits: [
      "Provides energy and essential fatty acids",
      "Helps absorb fat-soluble vitamins",
      "Important for hormone production",
    ],
    deficiencyRisks: ["Rare, as body can produce what it needs"],
    excessRisks: [
      "Increased LDL (bad) cholesterol",
      "Higher risk of heart disease",
      "Increased inflammation",
      "Weight gain if calories are excessive",
    ],
    recommendations: [
      "Limit to less than 10% of daily calories",
      "Choose plant-based sources when possible",
      "Focus on unsaturated fats instead",
    ],
  },
  addedSugars: {
    name: "Added Sugars",
    icon: <XCircle className="h-5 w-5" />,
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    benefits: ["Provides quick energy (but not essential)"],
    deficiencyRisks: ["None - added sugars are not essential nutrients"],
    excessRisks: [
      "Tooth decay and dental problems",
      "Blood sugar spikes and crashes",
      "Increased risk of obesity",
      "Higher risk of type 2 diabetes",
      "Mood swings and energy crashes",
      "Reduced appetite for nutritious foods",
      "Increased inflammation",
    ],
    recommendations: [
      "Limit to less than 10% of daily calories",
      "Choose whole fruits over sugary snacks",
      "Read labels carefully for hidden sugars",
      "Gradually reduce to adjust taste preferences",
    ],
  },
  sodium: {
    name: "Sodium",
    icon: <AlertTriangle className="h-5 w-5" />,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    benefits: [
      "Essential for fluid balance in the body",
      "Important for nerve and muscle function",
      "Helps maintain blood pressure",
    ],
    deficiencyRisks: ["Muscle cramps", "Fatigue and weakness", "Headaches", "Nausea (rare from food)"],
    excessRisks: [
      "High blood pressure",
      "Increased risk of heart disease",
      "Kidney strain",
      "Fluid retention and bloating",
      "Increased calcium loss",
    ],
    recommendations: [
      "Limit processed and packaged foods",
      "Use herbs and spices for flavor",
      "Choose fresh, whole foods",
      "Read nutrition labels carefully",
    ],
  },
  iodine: {
    name: "Iodine",
    icon: <Brain className="h-5 w-5" />,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    benefits: [
      "Essential for thyroid hormone production",
      "Critical for brain development and cognitive function",
      "Supports normal growth and development",
      "Regulates metabolism and energy production",
      "Important for nervous system function",
      "Prevents goiter and thyroid disorders",
      "Crucial during pregnancy for fetal brain development",
    ],
    deficiencyRisks: [
      "Goiter (enlarged thyroid gland)",
      "Hypothyroidism and reduced metabolism",
      "Intellectual disabilities and developmental delays",
      "Poor concentration and memory problems",
      "Fatigue and weakness",
      "Weight gain and cold intolerance",
      "In severe cases: cretinism in children",
      "Increased risk of thyroid cancer",
    ],
    excessRisks: [
      "Hyperthyroidism (overactive thyroid)",
      "Thyroid inflammation",
      "Nausea and stomach upset",
      "Metallic taste in mouth",
      "Skin rashes (rare)",
    ],
    goodSources: [
      "Iodized salt",
      "Seafood and seaweed",
      "Dairy products",
      "Eggs",
      "Fortified foods",
      "Bread made with iodized salt",
    ],
    recommendations: [
      "Use iodized salt for cooking and at the table",
      "Include seafood in the diet when available",
      "Choose fortified foods when possible",
      "Pregnant and breastfeeding women need extra iodine",
      "Store iodized salt properly (cool, dry place)",
    ],
  },
}

interface UserNutritionTargets {
  energy: number
  protein: number
  totalFat: number
  saturatedFat: number
  addedSugars: number
  sodium: number
  fiber: number
  calcium: number
  iron: number
  vitaminC: number
  vitaminA: number
  iodine: number
}

const DEFAULT_USER_TARGETS: UserNutritionTargets = {
  energy: 2000,
  protein: 50,
  totalFat: 65,
  saturatedFat: 20,
  addedSugars: 50,
  sodium: 2300,
  fiber: 30,
  calcium: 1000,
  iron: 18,
  vitaminC: 90,
  vitaminA: 900,
  iodine: 150,
}

export default function NutritionScanner() {
  const supabase = createClient()
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  
  const [appSettings, setAppSettings] = useState<AppSettings>({
    grocery_store_enabled: false,
    nutrition_scanner_enabled: true, // Default to true until we fetch
  })
  const [checkingSettings, setCheckingSettings] = useState(true)
  
  const [userTargets, setUserTargets] = useState<UserNutritionTargets>(DEFAULT_USER_TARGETS)
  const [targetsLoaded, setTargetsLoaded] = useState(false)
  const [isLoadingTargets, setIsLoadingTargets] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [popularProducts, setPopularProducts] = useState<any[]>([])
  const [manualEntry, setManualEntry] = useState<Partial<NutritionData>>({})
  const [selectedNutrient, setSelectedNutrient] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Check if feature is enabled
  useEffect(() => {
    const checkSettings = async () => {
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

  // Fetch user's nutrition targets and popular products on mount
  useEffect(() => {
    const fetchUserTargets = async () => {
      setIsLoadingTargets(true)
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: goals } = await supabase
            .from("nutrition_goals")
            .select("*")
            .eq("user_id", user.id)
            .single()

          if (goals) {
            setUserTargets({
              energy: goals.daily_calorie_goal || DEFAULT_USER_TARGETS.energy,
              protein: goals.daily_protein_goal || DEFAULT_USER_TARGETS.protein,
              totalFat: goals.daily_fat_goal || DEFAULT_USER_TARGETS.totalFat,
              saturatedFat: goals.daily_saturated_fat_goal || DEFAULT_USER_TARGETS.saturatedFat,
              addedSugars: 50, // Default, not stored separately
              sodium: goals.daily_sodium_goal || DEFAULT_USER_TARGETS.sodium,
              fiber: goals.daily_fiber_goal || DEFAULT_USER_TARGETS.fiber,
              calcium: goals.daily_calcium_goal || DEFAULT_USER_TARGETS.calcium,
              iron: goals.daily_iron_goal || DEFAULT_USER_TARGETS.iron,
              vitaminC: goals.daily_vitamin_c_goal || DEFAULT_USER_TARGETS.vitaminC,
              vitaminA: goals.daily_vitamin_a_goal || DEFAULT_USER_TARGETS.vitaminA,
              iodine: goals.daily_iodine_goal || DEFAULT_USER_TARGETS.iodine,
            })
            setTargetsLoaded(true)
          }
        }

        // Fetch popular products
        const { data: products } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(8)

        if (products) {
          setPopularProducts(products)
        }
      } catch (error) {
        console.error("[v0] Error fetching data:", error)
      } finally {
        setIsLoadingTargets(false)
      }
    }

    // Load recent searches from localStorage
    const savedSearches = localStorage.getItem("vitavege_recent_searches")
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches))
    }

    fetchUserTargets()
  }, [supabase])

  const searchProducts = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      let queryBuilder = supabase
        .from("products")
        .select("*")
        .or(`name.ilike.%${query}%,brand.ilike.%${query}%,description.ilike.%${query}%`)

      if (selectedCategory !== "all") {
        queryBuilder = queryBuilder.eq("category", selectedCategory)
      }

      const { data, error } = await queryBuilder.limit(20)

      if (error) throw error
      setSearchResults(data || [])

      // Save to recent searches
      if (query.trim()) {
        const updatedSearches = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5)
        setRecentSearches(updatedSearches)
        localStorage.setItem("vitavege_recent_searches", JSON.stringify(updatedSearches))
      }
    } catch (error) {
      console.error("[v0] Product search error:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const selectProduct = (product: any) => {
    setNutritionData({
      productName: product.name,
      servingSize: product.serving_size || "100g",
      energy: product.calories || 0,
      protein: product.protein || 0,
      totalFat: product.fat || 0,
      saturatedFat: product.saturated_fat || 0,
      addedSugars: product.sugar || 0,
      sodium: product.sodium || 0,
      fiber: product.fiber || 0,
      calcium: product.calcium || 0,
      iron: product.iron || 0,
      vitaminC: product.vitamin_c || 0,
      vitaminA: product.vitamin_a || 0,
      iodine: product.iodine || 0,
    })
  }

  const PRODUCT_CATEGORIES = [
    { value: "all", label: "All Products" },
    { value: "grains", label: "Grains & Cereals" },
    { value: "legumes", label: "Legumes & Beans" },
    { value: "vegetables", label: "Vegetables" },
    { value: "fruits", label: "Fruits" },
    { value: "nuts", label: "Nuts & Seeds" },
    { value: "beverages", label: "Beverages" },
    { value: "snacks", label: "Snacks" },
    { value: "dairy_alternatives", label: "Dairy Alternatives" },
    { value: "protein", label: "Protein Foods" },
  ]

  const getDailyValues = (): DailyValues => {
    return userTargets
  }

  const calculatePercentageDV = (nutrient: keyof DailyValues, amount: number) => {
    const dv = getDailyValues()[nutrient]
    return Math.round((amount / dv) * 100)
  }

  const getTrafficLightColor = (percentageDV: number, nutrient: string) => {
    // For beneficial nutrients (protein, fiber, calcium, iron, vitamins, iodine)
    if (["protein", "fiber", "calcium", "iron", "vitaminC", "vitaminA", "iodine"].includes(nutrient)) {
      if (percentageDV >= 20) return "green" // Excellent source
      if (percentageDV >= 10) return "yellow" // Good source
      return "red" // Poor source
    }

    // For nutrients to limit (saturated fat, added sugars, sodium)
    if (["saturatedFat", "addedSugars", "sodium"].includes(nutrient)) {
      if (percentageDV <= 5) return "green" // Low
      if (percentageDV <= 20) return "yellow" // Moderate
      return "red" // High
    }

    // For total fat and energy
    if (nutrient === "totalFat") {
      if (percentageDV <= 10) return "green"
      if (percentageDV <= 20) return "yellow"
      return "red"
    }

    if (nutrient === "energy") {
      if (percentageDV <= 10) return "green"
      if (percentageDV <= 15) return "yellow"
      return "red"
    }

    return "yellow"
  }

  const getOverallRating = (data: NutritionData) => {
    const nutrients = [
      { name: "energy", value: data.energy, beneficial: false },
      { name: "saturatedFat", value: data.saturatedFat, beneficial: false },
      { name: "addedSugars", value: data.addedSugars, beneficial: false },
      { name: "sodium", value: data.sodium, beneficial: false },
      { name: "protein", value: data.protein, beneficial: true },
      { name: "fiber", value: data.fiber, beneficial: true },
      { name: "calcium", value: data.calcium, beneficial: true },
    ]

    let greenCount = 0
    let redCount = 0

    nutrients.forEach((nutrient) => {
      const percentageDV = calculatePercentageDV(nutrient.name as keyof DailyValues, nutrient.value)
      const color = getTrafficLightColor(percentageDV, nutrient.name)
      if (color === "green") greenCount++
      if (color === "red") redCount++
    })

    if (greenCount >= 4 && redCount <= 1) return "green"
    if (redCount >= 3) return "red"
    return "yellow"
  }

  const simulateScanning = () => {
    setIsScanning(true)
    setTimeout(() => {
      // Simulate scanned data for a typical children's cereal with additional nutrients
      setNutritionData({
        productName: "Children's Breakfast Cereal",
        servingSize: "30g with 125ml milk",
        energy: 180,
        protein: 6,
        totalFat: 3,
        saturatedFat: 1.5,
        transFat: 0,
        addedSugars: 8,
        sodium: 150,
        fiber: 3,
        calcium: 120,
        iron: 4.5,
        vitaminC: 12,
        vitaminA: 150,
        iodine: 22, // Add this line
      })
      setIsScanning(false)
    }, 2000)
  }

  const handleManualSubmit = () => {
    if (manualEntry.productName && manualEntry.energy) {
      setNutritionData({
        productName: manualEntry.productName || "Unknown Product",
        servingSize: manualEntry.servingSize || "1 serving",
        energy: manualEntry.energy || 0,
        protein: manualEntry.protein || 0,
        totalFat: manualEntry.totalFat || 0,
        saturatedFat: manualEntry.saturatedFat || 0,
        transFat: manualEntry.transFat || 0,
        addedSugars: manualEntry.addedSugars || 0,
        sodium: manualEntry.sodium || 0,
        fiber: manualEntry.fiber || 0,
        calcium: manualEntry.calcium || 0,
        iron: manualEntry.iron || 0,
        vitaminC: manualEntry.vitaminC || 0,
        vitaminA: manualEntry.vitaminA || 0,
        iodine: manualEntry.iodine || 0, // Add this line
      })
    }
  }

  const TrafficLightIndicator = ({
    color,
    label,
    percentage,
  }: { color: string; label: string; percentage: number }) => {
    const colorClasses = {
      green: "bg-green-500 border-green-600 text-white",
      yellow: "bg-yellow-500 border-yellow-600 text-white",
      red: "bg-red-500 border-red-600 text-white",
    }

    const icons = {
      green: <CheckCircle className="h-4 w-4" />,
      yellow: <AlertTriangle className="h-4 w-4" />,
      red: <XCircle className="h-4 w-4" />,
    }

    return (
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 ${colorClasses[color as keyof typeof colorClasses]}`}
      >
        {icons[color as keyof typeof icons]}
        <span className="font-semibold text-sm">{label}</span>
        <span className="text-xs">{percentage}% DV</span>
      </div>
    )
  }

  const NutrientCard = ({ nutrientKey, value, unit }: { nutrientKey: string; value: number; unit: string }) => {
    const info = nutrientInfo[nutrientKey as keyof typeof nutrientInfo]
    if (!info) return null

    const percentageDV = calculatePercentageDV(nutrientKey as keyof DailyValues, value)
    const color = getTrafficLightColor(percentageDV, nutrientKey)

    return (
      <Card
        className={`cursor-pointer transition-all duration-300 hover:shadow-lg border-2 ${
          selectedNutrient === nutrientKey ? info.borderColor : "border-gray-200"
        } ${info.bgColor}`}
        onClick={() => setSelectedNutrient(selectedNutrient === nutrientKey ? null : nutrientKey)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${info.bgColor} ${info.color}`}>{info.icon}</div>
              <div>
                <h4 className="font-semibold text-sm">{info.name}</h4>
                <p className="text-xs text-gray-600">
                  {value}
                  {unit}
                </p>
              </div>
            </div>
            <TrafficLightIndicator color={color} label={`${percentageDV}%`} percentage={percentageDV} />
          </div>

          {selectedNutrient === nutrientKey && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 border-t pt-4"
            >
              <div>
                <h5 className="font-semibold text-green-700 mb-2 flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  Health Benefits
                </h5>
                <ul className="text-xs space-y-1">
                  {info.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-1">
                      <span className="text-green-500 mt-0.5">•</span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {info.deficiencyRisks.length > 0 && (
                <div>
                  <h5 className="font-semibold text-orange-700 mb-2 flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    Deficiency Risks
                  </h5>
                  <ul className="text-xs space-y-1">
                    {info.deficiencyRisks.map((risk, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <span className="text-orange-500 mt-0.5">•</span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {info.excessRisks && info.excessRisks.length > 0 && (
                <div>
                  <h5 className="font-semibold text-red-700 mb-2 flex items-center gap-1">
                    <XCircle className="h-4 w-4" />
                    Excess Risks
                  </h5>
                  <ul className="text-xs space-y-1">
                    {info.excessRisks.map((risk, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <span className="text-red-500 mt-0.5">•</span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {info.goodSources && (
                <div>
                  <h5 className="font-semibold text-green-700 mb-2 flex items-center gap-1">
                    <Heart className="h-4 w-4" />
                    Best Food Sources
                  </h5>
                  <div className="flex flex-wrap gap-1">
                    {info.goodSources.map((source, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {source}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {info.recommendations && (
                <div>
                  <h5 className="font-semibold text-emerald-700 mb-2 flex items-center gap-1">
                    <Target className="h-4 w-4" />
                    Recommendations
                  </h5>
                  <ul className="text-xs space-y-1">
                    {info.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <span className="text-emerald-500 mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </CardContent>
      </Card>
    )
  }

  // Show loading state while checking settings
  if (checkingSettings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-50 to-emerald-50 dark:from-background dark:via-background dark:to-background pb-24">
        <div className="container-responsive py-6 sm:py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-10 w-64 bg-muted rounded" />
            <div className="h-96 bg-muted rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  // Show Coming Soon page if feature is disabled
  if (!appSettings.nutrition_scanner_enabled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-emerald-50 to-emerald-50 dark:from-background dark:via-background dark:to-background pb-24">
        <div className="container-responsive py-6 sm:py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-emerald-400 rounded-full blur-2xl opacity-30 animate-pulse"></div>
              <div className="relative p-8 bg-gradient-to-br from-emerald-100 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-900/30 rounded-full">
                <Scan className="h-16 w-16 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            
            <Badge className="mb-4 px-4 py-2 text-sm bg-gradient-to-r from-emerald-500 to-emerald-500 text-white border-0">
              <Clock className="h-4 w-4 mr-2" />
              Coming Soon
            </Badge>
            
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Nutrition Scanner
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-md mb-8">
              AI-powered nutrition label scanning is coming soon. 
              Analyze any food product instantly!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/">
                <Button className="btn-primary bg-emerald-600 hover:bg-emerald-700">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <Link href="/learn">
                <Button variant="outline" className="bg-transparent">
                  <Leaf className="h-4 w-4 mr-2" />
                  Learn About Nutrition
                </Button>
              </Link>
            </div>
            
            <Card className="mt-12 max-w-lg border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-2">What to expect:</h3>
                <ul className="text-sm text-muted-foreground space-y-2 text-left">
                  <li className="flex items-start gap-2">
                    <Camera className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    Scan nutrition labels with your camera
                  </li>
                  <li className="flex items-start gap-2">
                    <BarChart3 className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    Get detailed nutritional breakdown instantly
                  </li>
                  <li className="flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    AI-powered health recommendations
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                    Track scanned foods in your daily intake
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
    <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-emerald-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative py-12 sm:py-16">
        <div className="container-responsive">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-12">
            {/* Content */}
            <div className="text-center lg:text-left">
              <Link href="/">
                <Button variant="outline" className="mb-6 group bg-transparent">
                  <ArrowRight className="mr-2 h-4 w-4 rotate-180 transition-transform group-hover:-translate-x-1" />
                  Back to Home
                </Button>
              </Link>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-green-800 mb-4 leading-tight">
                Nutrition <span className="gradient-text">Scanner</span>
              </h1>
              <p className="text-lg sm:text-xl text-green-600 mb-6 leading-relaxed">
                Scan packaged foods to get instant nutrition ratings and detailed nutrient information for children aged
                1-18 years in Ghana
              </p>
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Green: Excellent
                </Badge>
                <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Yellow: Moderate
                </Badge>
                <Badge className="bg-red-100 text-red-700 hover:bg-red-200">
                  <XCircle className="h-3 w-3 mr-1" />
                  Red: Limit
                </Badge>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative animate-scale-in">
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-500/20 rounded-3xl blur-2xl"></div>
              <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                <Image
                  src="/images/supplement-capsule.jpg"
                  alt="Nutrition scanning technology for healthy food choices"
                  width={500}
                  height={400}
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-green-900/30 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="glass-green p-3 rounded-xl">
                    <p className="text-white font-semibold text-sm">
                      📱 Smart nutrition analysis with detailed nutrient insights
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Your Nutrition Targets */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <Card className="card-enhanced shadow-large">
              <CardHeader className="gradient-secondary">
                <CardTitle className="text-green-800 flex items-center gap-2">
                  <Target className="h-6 w-6" />
                  Your Daily Nutrition Targets
                </CardTitle>
                <CardDescription>
                  {targetsLoaded
                    ? "Using your personalized nutrition targets from account preferences."
                    : "Using default nutrition targets. Set your personalized targets in account preferences."}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {isLoadingTargets ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                    <span className="ml-2 text-muted-foreground">Loading your targets...</span>
                  </div>
                ) : (
                  <>
                    {/* Targets Summary */}
                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 mb-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <Zap className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-green-800">
                              {targetsLoaded ? "Personalized Targets" : "Default Targets"}
                            </h3>
                            <p className="text-sm text-green-600">
                              {targetsLoaded
                                ? "Based on your account preferences"
                                : "Sign in and set your targets for personalized analysis"}
                            </p>
                          </div>
                        </div>
                        <Link href="/account?tab=preferences">
                          <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                            <Settings className="h-4 w-4" />
                            Edit Targets
                          </Button>
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-center">
                        <div className="bg-white p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-orange-600">{userTargets.energy}</div>
                          <div className="text-xs text-gray-600">kcal/day</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-emerald-600">{userTargets.protein}g</div>
                          <div className="text-xs text-gray-600">protein</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-green-600">{userTargets.fiber}g</div>
                          <div className="text-xs text-gray-600">fiber</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-teal-600">{userTargets.calcium}mg</div>
                          <div className="text-xs text-gray-600">calcium</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-red-600">{userTargets.iron}mg</div>
                          <div className="text-xs text-gray-600">iron</div>
                        </div>
                        <div className="bg-white p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-emerald-600">{userTargets.iodine}mcg</div>
                          <div className="text-xs text-gray-600">iodine</div>
                        </div>
                      </div>
                    </div>

                    {/* Calculator Link */}
                    {!targetsLoaded && (
                      <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm text-amber-800">
                            For accurate results, set your personalized nutrition targets based on your age, weight, and
                            activity level.
                          </p>
                        </div>
                        <a
                          href="https://calculator.thevegangym.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-sm font-medium text-amber-700 hover:text-amber-900 whitespace-nowrap"
                        >
                          Calculate <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <Tabs defaultValue="search" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 h-auto p-1 bg-green-50 rounded-xl">
              <TabsTrigger value="search" className="data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg py-3 flex flex-col gap-1">
                <Search className="h-5 w-5" />
                <span className="text-xs sm:text-sm">Search Products</span>
              </TabsTrigger>
              <TabsTrigger value="scan" className="data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg py-3 flex flex-col gap-1">
                <Camera className="h-5 w-5" />
                <span className="text-xs sm:text-sm">Scan Label</span>
              </TabsTrigger>
              <TabsTrigger value="manual" className="data-[state=active]:bg-white data-[state=active]:shadow-md rounded-lg py-3 flex flex-col gap-1">
                <Edit3 className="h-5 w-5" />
                <span className="text-xs sm:text-sm">Manual Entry</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="scan" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Card className="card-enhanced shadow-large">
                  <CardHeader className="gradient-secondary">
                    <CardTitle className="text-green-800 flex items-center gap-2">
                      <Camera className="h-6 w-6" />
                      Scan Nutrition Facts
                    </CardTitle>
                    <CardDescription>Take a photo of the nutrition facts label or upload an image</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="border-2 border-dashed border-green-300 rounded-xl p-8 text-center bg-green-50">
                        {isScanning ? (
                          <div className="space-y-4">
                            <div className="animate-spin mx-auto">
                              <Scan className="h-12 w-12 text-green-600" />
                            </div>
                            <p className="text-green-700 font-medium">Analyzing nutrition facts...</p>
                            <Progress value={75} className="w-full" />
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <Camera className="h-16 w-16 text-green-400 mx-auto" />
                            <div>
                              <h3 className="font-semibold text-green-800 mb-2">Scan Nutrition Label</h3>
                              <p className="text-sm text-green-600 mb-4">
                                Point your camera at the nutrition facts panel on the package
                              </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                              <Button onClick={simulateScanning} className="btn-primary">
                                <Camera className="h-4 w-4 mr-2" />
                                Open Camera
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                className="border-green-300 text-green-700 hover:bg-green-50"
                              >
                                <Scan className="h-4 w-4 mr-2" />
                                Upload Image
                              </Button>
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={simulateScanning}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Category Filter */}
                      <div className="flex flex-wrap gap-2">
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <Button
                            key={cat.value}
                            variant={selectedCategory === cat.value ? "default" : "outline"}
                            size="sm"
                            onClick={() => setSelectedCategory(cat.value)}
                            className={`rounded-full text-xs ${
                              selectedCategory === cat.value 
                                ? "bg-emerald-600 hover:bg-emerald-700" 
                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50 bg-transparent"
                            }`}
                          >
                            {cat.label}
                          </Button>
                        ))}
                      </div>

                      {/* Recent Searches */}
                    {!searchQuery && recentSearches.length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          Recent Searches
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {recentSearches.map((search, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSearchQuery(search)
                                searchProducts(search)
                              }}
                              className="rounded-full bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                            >
                              {search}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Search Results */}
                    {searchResults.length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-sm font-medium text-muted-foreground mb-3">
                          Found {searchResults.length} results
                        </h4>
                        <div className="grid gap-3 max-h-[400px] overflow-y-auto pr-2">
                          {searchResults.map((product) => (
                            <div
                              key={product.id}
                              onClick={() => selectProduct(product)}
                              className="p-4 border-2 border-gray-100 rounded-xl hover:border-emerald-300 hover:bg-emerald-50/50 cursor-pointer transition-all group"
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                  <h5 className="font-semibold text-gray-900 group-hover:text-emerald-700 truncate">
                                    {product.name}
                                  </h5>
                                  <p className="text-sm text-muted-foreground">
                                    {product.brand && <span className="font-medium">{product.brand}</span>}
                                    {product.brand && product.serving_size && " - "}
                                    {product.serving_size}
                                  </p>
                                  {product.description && (
                                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">{product.description}</p>
                                  )}
                                </div>
                                <div className="text-right flex-shrink-0">
                                  <div className="text-lg font-bold text-emerald-600">{product.calories}</div>
                                  <div className="text-xs text-muted-foreground">kcal</div>
                                </div>
                              </div>
                              <div className="flex gap-4 mt-3 text-xs">
                                <div className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                  <span className="text-gray-600">Protein: {product.protein}g</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                  <span className="text-gray-600">Carbs: {product.carbohydrates}g</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                                  <span className="text-gray-600">Fat: {product.fat}g</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                  <span className="text-gray-600">Fiber: {product.fiber}g</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No Results */}
                    {searchQuery && searchResults.length === 0 && !isSearching && (
                      <div className="mt-8 text-center py-8">
                        <Search className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <h4 className="font-medium text-gray-700">No products found</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          Try a different search term or browse categories
                        </p>
                      </div>
                    )}

                    {/* Popular Products */}
                    {!searchQuery && popularProducts.length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                          <TrendingUp className="h-4 w-4" />
                          Popular Products
                        </h4>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {popularProducts.slice(0, 6).map((product) => (
                            <div
                              key={product.id}
                              onClick={() => selectProduct(product)}
                              className="p-3 border border-gray-100 rounded-xl hover:border-emerald-300 hover:bg-emerald-50/50 cursor-pointer transition-all group flex items-center gap-3"
                            >
                              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                <span className="text-emerald-600 font-bold text-sm">
                                  {product.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <h5 className="font-medium text-sm text-gray-900 group-hover:text-emerald-700 truncate">
                                  {product.name}
                                </h5>
                                <p className="text-xs text-muted-foreground">{product.calories} kcal</p>
                              </div>
                              <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-emerald-600 flex-shrink-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>

          {/* Results */}
          {nutritionData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="space-y-6"
            >
              {/* Overall Rating */}
              <Card className="card-enhanced shadow-large">
                <CardHeader>
                  <CardTitle className="text-center text-2xl">
                    Nutrition Rating for {nutritionData.productName}
                  </CardTitle>
                  <CardDescription className="text-center">
Serving size: {nutritionData.servingSize} | Daily target: {getDailyValues().energy} kcal
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-4">
                    {(() => {
                      const rating = getOverallRating(nutritionData)
                      const ratingConfig = {
                        green: {
                          color: "text-green-600",
                          bg: "bg-green-50",
                          border: "border-green-200",
                          icon: <CheckCircle className="h-16 w-16 text-green-500" />,
                          title: "Excellent Choice!",
                          description: "This product meets nutritional standards for children and is a healthy choice.",
                        },
                        yellow: {
                          color: "text-yellow-600",
                          bg: "bg-yellow-50",
                          border: "border-yellow-200",
                          icon: <AlertTriangle className="h-16 w-16 text-yellow-500" />,
                          title: "Moderate Choice",
                          description: "This product is okay in moderation. Consider balancing with healthier options.",
                        },
                        red: {
                          color: "text-red-600",
                          bg: "bg-red-50",
                          border: "border-red-200",
                          icon: <XCircle className="h-16 w-16 text-red-500" />,
                          title: "Limit This Product",
                          description: "This product should be consumed sparingly. Look for healthier alternatives.",
                        },
                      }

                      const config = ratingConfig[rating as keyof typeof ratingConfig]

                      return (
                        <div className={`p-6 rounded-2xl border-2 ${config.bg} ${config.border}`}>
                          <div className="flex justify-center mb-4">{config.icon}</div>
                          <h3 className={`text-2xl font-bold mb-2 ${config.color}`}>{config.title}</h3>
                          <p className={`${config.color} opacity-80`}>{config.description}</p>
                        </div>
                      )
                    })()}
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Nutrient Analysis */}
              <Card className="card-enhanced shadow-large">
                <CardHeader>
                  <CardTitle className="text-green-800 flex items-center gap-2">
                    <Brain className="h-6 w-6" />
                    Detailed Nutrient Analysis
                  </CardTitle>
                  <CardDescription>
Click on any nutrient to learn about its benefits, deficiency risks, and food sources. Values are
                          based on your personalized daily targets.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <NutrientCard nutrientKey="energy" value={nutritionData.energy} unit=" kcal" />
                    <NutrientCard nutrientKey="protein" value={nutritionData.protein} unit="g" />
                    <NutrientCard nutrientKey="fiber" value={nutritionData.fiber} unit="g" />
                    <NutrientCard nutrientKey="calcium" value={nutritionData.calcium} unit="mg" />
                    {nutritionData.iron !== undefined && nutritionData.iron > 0 && (
                      <NutrientCard nutrientKey="iron" value={nutritionData.iron} unit="mg" />
                    )}
                    {nutritionData.vitaminC !== undefined && nutritionData.vitaminC > 0 && (
                      <NutrientCard nutrientKey="vitaminC" value={nutritionData.vitaminC} unit="mg" />
                    )}
                    {nutritionData.vitaminA !== undefined && nutritionData.vitaminA > 0 && (
                      <NutrientCard nutrientKey="vitaminA" value={nutritionData.vitaminA} unit="mcg" />
                    )}
                    <NutrientCard nutrientKey="saturatedFat" value={nutritionData.saturatedFat} unit="g" />
                    <NutrientCard nutrientKey="addedSugars" value={nutritionData.addedSugars} unit="g" />
                    <NutrientCard nutrientKey="sodium" value={nutritionData.sodium} unit="mg" />
                    {nutritionData.iodine !== undefined && nutritionData.iodine > 0 && (
                      <NutrientCard nutrientKey="iodine" value={nutritionData.iodine} unit="mcg" />
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Educational Section */}
              <Card className="card-enhanced shadow-large gradient-accent">
                <CardHeader>
<CardTitle className="text-green-800 flex items-center gap-2">
                          <Zap className="h-6 w-6" />
                          Smart Recommendations Based on Your Targets
                        </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white p-4 rounded-xl shadow-soft">
<h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              What's Good About This Product
                            </h4>
                      <ul className="text-sm space-y-2 text-gray-600">
                        {nutritionData.protein >= getDailyValues().protein * 0.1 && (
<li>• Good source of protein for muscle maintenance and overall health</li>
                        )}
                        {nutritionData.fiber >= getDailyValues().fiber * 0.1 && (
<li>• Contains beneficial fiber for healthy digestion and satiety</li>
                        )}
                        {nutritionData.calcium >= getDailyValues().calcium * 0.1 && (
<li>• Provides calcium for strong bones and teeth</li>
                        )}
{nutritionData.iron && nutritionData.iron >= getDailyValues().iron * 0.1 && (
                                  <li>• Good iron content supports energy levels and oxygen transport</li>
                                )}
                        {nutritionData.vitaminC && nutritionData.vitaminC >= getDailyValues().vitaminC * 0.1 && (
                          <li>• Contains vitamin C to boost immune system and help iron absorption</li>
                        )}
                      </ul>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-soft">
                      <h4 className="font-semibold text-orange-800 mb-3">⚠️ Watch Out For</h4>
                      <ul className="text-sm space-y-2 text-gray-600">
                        {nutritionData.addedSugars > getDailyValues().addedSugars * 0.2 && (
<li>• High in added sugars - limit portions and balance with healthier options</li>
                        )}
                        {nutritionData.sodium > getDailyValues().sodium * 0.2 && (
<li>• High sodium content - may contribute to high blood pressure over time</li>
                        )}
                        {nutritionData.saturatedFat > getDailyValues().saturatedFat * 0.2 && (
<li>• High in saturated fat - choose heart-healthy alternatives when possible</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Educational Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Card className="card-enhanced shadow-large">
              <CardHeader>
                <CardTitle className="text-green-800 text-center">Understanding the Traffic Light System</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-green-700">Green - Go!</h3>
                    <p className="text-sm text-gray-600">
                      Excellent nutritional choice. These foods provide good nutrition and can be eaten regularly.
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto">
                      <AlertTriangle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-yellow-700">Yellow - Caution</h3>
                    <p className="text-sm text-gray-600">
                      Moderate choice. Okay in moderation as part of a balanced diet.
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto">
                      <XCircle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-red-700">Red - Stop</h3>
                    <p className="text-sm text-gray-600">
                      Limit these foods. High in nutrients that should be consumed sparingly.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

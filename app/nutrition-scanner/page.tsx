"use client"

import { useMemo, useState, useEffect, type ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Camera, ArrowRight, AlertTriangle, CheckCircle, XCircle, Heart, Shield, Zap, Target, Brain, Bone, Eye, MinusCircle as Muscle, Activity, Droplets, BookOpen, Settings, ExternalLink, Loader2, Search, Edit3 } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { createClient } from "@/lib/supabase/client"
import { LabelOcrScanner } from "@/components/nutrition/label-ocr-scanner"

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

type NutrientInfo = {
  name: string
  icon: ReactNode
  color: string
  bgColor: string
  borderColor: string
  benefits: string[]
  deficiencyRisks: string[]
  excessRisks?: string[]
  goodSources?: string[]
  recommendations?: string[]
}

// Nutrient information database
const nutrientInfo: Record<string, NutrientInfo> = {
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
  const supabase = useMemo(() => createClient(), [])
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null)
  const [userTargets, setUserTargets] = useState<UserNutritionTargets>(DEFAULT_USER_TARGETS)
  const [targetsLoaded, setTargetsLoaded] = useState(false)
  const [isLoadingTargets, setIsLoadingTargets] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searchError, setSearchError] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [popularProducts, setPopularProducts] = useState<any[]>([])
  const [manualEntry, setManualEntry] = useState<Partial<NutritionData>>({})
  const [selectedNutrient, setSelectedNutrient] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("search")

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

    fetchUserTargets()
  }, [supabase])

  const searchProducts = async (query: string, category = selectedCategory) => {
    const term = query.trim().replace(/[,%()]/g, " ").replace(/\s+/g, " ")
    if (!term) {
      setSearchResults([])
      setSearchError(null)
      return
    }

    setIsSearching(true)
    setSearchError(null)
    try {
      let queryBuilder = supabase
        .from("products")
        .select("*")
        .or(`name.ilike.%${term}%,brand.ilike.%${term}%,category.ilike.%${term}%`)

      if (category !== "all") {
        queryBuilder = queryBuilder.eq("category", category)
      }

      const { data, error } = await queryBuilder.limit(20)
      if (error) throw error
      setSearchResults(data || [])
    } catch (error) {
      console.error("[v0] Product search error:", error)
      setSearchResults([])
      setSearchError("Product search is unavailable right now. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  const selectProduct = (product: any) => {
    setNutritionData({
      productName: product.name,
      servingSize: product.serving_size || "100g",
      energy: product.calories ?? 0,
      protein: product.protein_g ?? 0,
      totalFat: product.fat_g ?? 0,
      saturatedFat: product.saturated_fat_g ?? 0,
      transFat: product.trans_fat_g ?? 0,
      addedSugars: product.added_sugar_g ?? product.sugar_g ?? 0,
      sodium: product.sodium_mg ?? 0,
      fiber: product.fiber_g ?? 0,
      calcium: product.calcium_mg ?? 0,
      iron: product.iron_mg ?? 0,
      vitaminC: product.vitamin_c_mg ?? 0,
      vitaminA: product.vitamin_a_mcg ?? 0,
      iodine: product.iodine_mcg ?? 0,
    })
  }

  const PRODUCT_CATEGORIES = [
    { value: "all", label: "All foods" },
    { value: "Breakfast Cereals", label: "Breakfast cereals" },
    { value: "Plant-Based Milk", label: "Plant-based milk" },
    { value: "Bread & Bakery", label: "Bread & bakery" },
    { value: "Dairy", label: "Dairy" },
    { value: "Legumes", label: "Legumes" },
    { value: "Grains", label: "Grains" },
    { value: "Spreads", label: "Spreads" },
    { value: "Fruits", label: "Fruits" },
    { value: "Vegetables", label: "Vegetables" },
    { value: "Plant-Based Protein", label: "Plant protein" },
    { value: "Processed Foods", label: "Processed foods" },
    { value: "Beverages", label: "Beverages" },
    { value: "Snacks", label: "Snacks" },
    { value: "Seeds & Nuts", label: "Seeds & nuts" },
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

  const handleManualSubmit = () => {
    if (manualEntry.productName?.trim() && manualEntry.energy != null) {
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
                <p className="text-xs text-muted-foreground">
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

  return (
    <div className="min-h-screen bg-background">
      <section className="bg-primary text-primary-foreground">
        <div className="container-responsive py-10 sm:py-14">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <Link href="/">
              <Button
                variant="outline"
                className="group mb-6 rounded-full border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
              >
                <ArrowRight className="mr-2 size-4 rotate-180 transition-transform group-hover:-translate-x-1" />
                Back to Home
              </Button>
            </Link>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Nutrition Scanner
            </h1>
            <p className="mb-6 mt-4 max-w-2xl text-base leading-relaxed text-pretty text-primary-foreground/80 sm:text-lg">
              Scan a packaged food label or search the product library to compare nutrients with your daily targets.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge className="rounded-full bg-background text-foreground hover:bg-background/90">
                <CheckCircle className="mr-1 size-3" />
                Green: Excellent
              </Badge>
              <Badge className="rounded-full bg-background text-foreground hover:bg-background/90">
                <AlertTriangle className="mr-1 size-3" />
                Yellow: Moderate
              </Badge>
              <Badge className="rounded-full bg-background text-foreground hover:bg-background/90">
                <XCircle className="mr-1 size-3" />
                Red: Limit
              </Badge>
            </div>
            <Button asChild className="mt-6 rounded-full bg-foreground text-background hover:bg-foreground/85">
              <Link href="#scanner-tools" onClick={() => setActiveTab("scan")}>Scan a label</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="container-responsive">
          {/* Your Nutrition Targets */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <Card className="card-enhanced shadow-large">
              <CardHeader className="gradient-secondary">
                <CardTitle className="text-foreground flex items-center gap-2">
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
                    <div className="mb-4 rounded-3xl border border-border bg-secondary p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-full bg-background p-2 text-primary">
                            <Zap className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-foreground">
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
                        <div className="bg-card p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-orange-600">{userTargets.energy}</div>
                          <div className="text-xs text-muted-foreground">kcal/day</div>
                        </div>
                        <div className="bg-card p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-emerald-600">{userTargets.protein}g</div>
                          <div className="text-xs text-muted-foreground">protein</div>
                        </div>
                        <div className="bg-card p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-green-600">{userTargets.fiber}g</div>
                          <div className="text-xs text-muted-foreground">fiber</div>
                        </div>
                        <div className="bg-card p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-teal-600">{userTargets.calcium}mg</div>
                          <div className="text-xs text-muted-foreground">calcium</div>
                        </div>
                        <div className="bg-card p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-red-600">{userTargets.iron}mg</div>
                          <div className="text-xs text-muted-foreground">iron</div>
                        </div>
                        <div className="bg-card p-3 rounded-lg shadow-soft">
                          <div className="text-lg font-bold text-emerald-600">{userTargets.iodine}mcg</div>
                          <div className="text-xs text-muted-foreground">iodine</div>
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

          <Tabs id="scanner-tools" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid h-auto w-full grid-cols-3 rounded-full border border-border bg-card p-1">
              <TabsTrigger value="search" className="flex flex-col gap-1 rounded-full py-3">
                <Search className="size-5" aria-hidden="true" />
                <span className="text-xs sm:text-sm">Search foods</span>
              </TabsTrigger>
              <TabsTrigger value="scan" className="flex flex-col gap-1 rounded-full py-3">
                <Camera className="size-5" aria-hidden="true" />
                <span className="text-xs sm:text-sm">Scan label</span>
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex flex-col gap-1 rounded-full py-3">
                <Edit3 className="size-5" aria-hidden="true" />
                <span className="text-xs sm:text-sm">Enter manually</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="search">
              <Card className="card-enhanced shadow-large">
                <CardHeader>
                  <CardTitle className="text-foreground">Find a packaged food</CardTitle>
                  <CardDescription>Search the product database, then compare a serving with your daily targets.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-5">
                  <form
                    role="search"
                    onSubmit={(event) => {
                      event.preventDefault()
                      void searchProducts(searchQuery)
                    }}
                    className="flex gap-2"
                  >
                    <Label htmlFor="nutrition-product-search" className="sr-only">Search by food, brand, or category</Label>
                    <Input
                      id="nutrition-product-search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Try oats, bread, or beans"
                      autoComplete="off"
                    />
                    <Button type="submit" disabled={isSearching || !searchQuery.trim()} aria-label="Search products">
                      {isSearching ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : <Search data-icon="inline-start" aria-hidden="true" />}
                    </Button>
                  </form>

                  <div className="flex flex-wrap gap-2" aria-label="Filter products by category">
                    {PRODUCT_CATEGORIES.map((category) => (
                      <Button
                        key={category.value}
                        type="button"
                        variant={selectedCategory === category.value ? "default" : "outline"}
                        size="sm"
                        className="rounded-full"
                        onClick={() => {
                          setSelectedCategory(category.value)
                          if (searchQuery.trim()) void searchProducts(searchQuery, category.value)
                        }}
                      >
                        {category.label}
                      </Button>
                    ))}
                  </div>

                  {searchError && <p role="alert" className="text-sm text-destructive">{searchError}</p>}
                  {searchResults.length > 0 && (
                    <div className="flex flex-col gap-3" aria-live="polite">
                      <h3 className="text-sm font-medium text-muted-foreground">{searchResults.length} matching foods</h3>
                      {searchResults.map((product) => (
                        <Button
                          key={product.id}
                          type="button"
                          variant="outline"
                          onClick={() => selectProduct(product)}
                          className="h-auto w-full justify-between gap-4 rounded-2xl p-4 text-left"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-foreground">{product.name}</span>
                            <span className="mt-1 block text-xs font-normal text-muted-foreground">
                              {[product.brand, product.serving_size].filter(Boolean).join(" · ") || product.category || "Per serving"}
                            </span>
                            <span className="mt-2 block text-xs font-normal text-muted-foreground">
                              Protein {product.protein_g ?? 0}g · Carbs {product.carbs_g ?? 0}g · Fat {product.fat_g ?? 0}g · Fiber {product.fiber_g ?? 0}g
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-semibold text-primary">{product.calories ?? "—"}</span>
                            <span className="text-xs font-normal text-muted-foreground">kcal</span>
                          </span>
                        </Button>
                      ))}
                    </div>
                  )}
                  {searchQuery.trim() && !isSearching && !searchError && searchResults.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                      No matching products yet. Try another term or enter the label manually.
                    </p>
                  )}
                  {!searchQuery.trim() && popularProducts.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h3 className="text-sm font-medium text-muted-foreground">Recently added products</h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {popularProducts.slice(0, 6).map((product) => (
                          <Button
                            key={product.id}
                            type="button"
                            variant="outline"
                            onClick={() => selectProduct(product)}
                            className="h-auto justify-start gap-3 rounded-2xl p-3 text-left"
                          >
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-semibold text-primary">
                              {product.name.charAt(0).toUpperCase()}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-foreground">{product.name}</span>
                              <span className="text-xs font-normal text-muted-foreground">{product.calories ?? "—"} kcal</span>
                            </span>
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="scan">
              <Card className="card-enhanced shadow-large">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Camera className="size-5" aria-hidden="true" />
                    Read a nutrition facts label
                  </CardTitle>
                  <CardDescription>Capture the package label or choose a photo; review recognized values before analysis.</CardDescription>
                </CardHeader>
                <CardContent>
                  <LabelOcrScanner
                    onRecognized={(recognized) => {
                      setManualEntry(recognized)
                      setNutritionData(null)
                      setActiveTab("manual")
                    }}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="manual">
              <Card className="card-enhanced shadow-large">
                <CardHeader>
                  <CardTitle className="text-foreground">Review nutrition values</CardTitle>
                  <CardDescription>Check the serving size and values, correct anything the scan misread, then analyze.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      handleManualSubmit()
                    }}
                    className="flex flex-col gap-5"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="nutrition-product-name">Food name</Label>
                        <Input
                          id="nutrition-product-name"
                          required
                          value={manualEntry.productName ?? ""}
                          onChange={(event) => setManualEntry((current) => ({ ...current, productName: event.target.value }))}
                          placeholder="e.g. Whole grain cereal"
                        />
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="nutrition-serving-size">Serving size</Label>
                        <Input
                          id="nutrition-serving-size"
                          value={manualEntry.servingSize ?? ""}
                          onChange={(event) => setManualEntry((current) => ({ ...current, servingSize: event.target.value }))}
                          placeholder="e.g. 30 g"
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        { key: "energy", label: "Energy", unit: "kcal" },
                        { key: "protein", label: "Protein", unit: "g" },
                        { key: "totalFat", label: "Total fat", unit: "g" },
                        { key: "saturatedFat", label: "Saturated fat", unit: "g" },
                        { key: "transFat", label: "Trans fat", unit: "g" },
                        { key: "addedSugars", label: "Added sugars", unit: "g" },
                        { key: "sodium", label: "Sodium", unit: "mg" },
                        { key: "fiber", label: "Fiber", unit: "g" },
                        { key: "calcium", label: "Calcium", unit: "mg" },
                        { key: "iron", label: "Iron", unit: "mg" },
                        { key: "vitaminC", label: "Vitamin C", unit: "mg" },
                        { key: "vitaminA", label: "Vitamin A", unit: "mcg" },
                        { key: "iodine", label: "Iodine", unit: "mcg" },
                      ].map((field) => (
                        <div key={field.key} className="flex flex-col gap-2">
                          <Label htmlFor={`nutrition-${field.key}`}>{field.label} ({field.unit})</Label>
                          <Input
                            id={`nutrition-${field.key}`}
                            type="number"
                            min="0"
                            step="any"
                            value={manualEntry[field.key as keyof NutritionData] ?? ""}
                            onChange={(event) => setManualEntry((current) => ({
                              ...current,
                              [field.key]: event.target.value === "" ? undefined : Number(event.target.value),
                            }))}
                          />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Values are per serving. OCR is an estimate; confirm it against the package. This analysis is general nutrition information, not medical advice.
                    </p>
                    <Button type="submit" disabled={!manualEntry.productName?.trim() || manualEntry.energy == null}>
                      Analyze nutrition
                    </Button>
                  </form>
                </CardContent>
              </Card>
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
                    Nutrition snapshot for {nutritionData.productName}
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
                          title: "Closer to your targets",
                          description: "The tracked nutrients fall within the scanner’s reference bands for this serving.",
                        },
                        yellow: {
                          color: "text-yellow-600",
                          bg: "bg-yellow-50",
                          border: "border-yellow-200",
                          icon: <AlertTriangle className="h-16 w-16 text-yellow-500" />,
                          title: "Mixed nutrient profile",
                          description: "Some tracked nutrients are higher or lower relative to your daily targets.",
                        },
                        red: {
                          color: "text-red-600",
                          bg: "bg-red-50",
                          border: "border-red-200",
                          icon: <XCircle className="h-16 w-16 text-red-500" />,
                          title: "Several values are high",
                          description: "Several tracked nutrients are above your daily reference for one serving.",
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
                  <CardTitle className="text-foreground flex items-center gap-2">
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
<CardTitle className="text-foreground flex items-center gap-2">
                          <Zap className="h-6 w-6" />
                          Smart Recommendations Based on Your Targets
                        </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-card p-4 rounded-2xl shadow-soft">
<h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                              What's Good About This Product
                            </h4>
                      <ul className="text-sm space-y-2 text-muted-foreground">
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
                    <div className="bg-card p-4 rounded-2xl shadow-soft">
                      <h4 className="font-semibold text-orange-800 mb-3">⚠️ Watch Out For</h4>
                      <ul className="text-sm space-y-2 text-muted-foreground">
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
                <CardTitle className="text-foreground text-center">Understanding the Traffic Light System</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-green-700">Green - Go!</h3>
                    <p className="text-sm text-muted-foreground">
                      More of the beneficial nutrients or less of the nutrients to limit, compared with the selected reference values.
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto">
                      <AlertTriangle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-yellow-700">Yellow - Caution</h3>
                    <p className="text-sm text-muted-foreground">
                      A mixed result. Consider these values alongside the rest of the meal and your daily targets.
                    </p>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto">
                      <XCircle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-red-700">Red - Stop</h3>
                    <p className="text-sm text-muted-foreground">
                      One or more nutrients are above the selected reference bands for this serving; review the amounts.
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

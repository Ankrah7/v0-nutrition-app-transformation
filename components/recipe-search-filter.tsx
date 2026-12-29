"use client"

import { useState, useEffect, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Search,
  Filter,
  X,
  Leaf,
  Heart,
  Clock,
  Flame,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import type { Recipe } from "@/types/meal-planner"

interface RecipeSearchFilterProps {
  recipes: Recipe[]
  onFilteredRecipes: (recipes: Recipe[]) => void
  userAllergens?: string[]
}

const ALLERGEN_OPTIONS = [
  "gluten",
  "dairy",
  "eggs",
  "soy",
  "nuts",
  "tree nuts",
  "peanuts",
  "sesame",
  "shellfish",
]

const CATEGORY_OPTIONS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks" },
  { id: "dessert", label: "Dessert" },
  { id: "smoothie", label: "Smoothie" },
]

const DAILY_DOZEN_CATEGORIES = [
  "Beans",
  "Berries",
  "Other Fruits",
  "Cruciferous Vegetables",
  "Greens",
  "Other Vegetables",
  "Flaxseeds",
  "Nuts",
  "Spices",
  "Whole Grains",
  "Beverages",
]

export function RecipeSearchFilter({
  recipes,
  onFilteredRecipes,
  userAllergens = [],
}: RecipeSearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>(userAllergens)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedDailyDozen, setSelectedDailyDozen] = useState<string[]>([])
  const [calorieRange, setCalorieRange] = useState<[number, number]>([0, 1000])
  const [veganOnly, setVeganOnly] = useState(false)
  const [vegetarianOnly, setVegetarianOnly] = useState(false)
  const [maxPrepTime, setMaxPrepTime] = useState<number | null>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  const filterRecipes = useCallback(() => {
    let filtered = [...recipes]

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (recipe) =>
          recipe.name?.toLowerCase().includes(query) ||
          recipe.description?.toLowerCase().includes(query) ||
          recipe.ingredients?.some((ing: any) =>
            ing.name?.toLowerCase().includes(query)
          )
      )
    }

    // Allergen filter - exclude recipes with selected allergens
    if (selectedAllergens.length > 0) {
      filtered = filtered.filter((recipe) => {
        const recipeAllergens = recipe.allergens || []
        return !selectedAllergens.some((allergen) =>
          recipeAllergens.some(
            (ra: string) => ra.toLowerCase() === allergen.toLowerCase()
          )
        )
      })
    }

    // Category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((recipe) =>
        selectedCategories.includes(recipe.category?.toLowerCase() || "")
      )
    }

    // Daily Dozen filter
    if (selectedDailyDozen.length > 0) {
      filtered = filtered.filter((recipe) => {
        const dozenCats = recipe.daily_dozen_categories || []
        return selectedDailyDozen.some((cat) => dozenCats.includes(cat))
      })
    }

    // Calorie range filter
    if (calorieRange[0] > 0 || calorieRange[1] < 1000) {
      filtered = filtered.filter((recipe) => {
        const calories = recipe.calories || 0
        return calories >= calorieRange[0] && calories <= calorieRange[1]
      })
    }

    // Vegan filter
    if (veganOnly) {
      filtered = filtered.filter((recipe) => recipe.is_vegan === true)
    }

    // Vegetarian filter
    if (vegetarianOnly && !veganOnly) {
      filtered = filtered.filter(
        (recipe) => recipe.is_vegetarian === true || recipe.is_vegan === true
      )
    }

    // Prep time filter
    if (maxPrepTime !== null) {
      filtered = filtered.filter(
        (recipe) =>
          recipe.prep_time_minutes !== null &&
          recipe.prep_time_minutes <= maxPrepTime
      )
    }

    onFilteredRecipes(filtered)
  }, [
    recipes,
    searchQuery,
    selectedAllergens,
    selectedCategories,
    selectedDailyDozen,
    calorieRange,
    veganOnly,
    vegetarianOnly,
    maxPrepTime,
    onFilteredRecipes,
  ])

  useEffect(() => {
    filterRecipes()
  }, [filterRecipes])

  const toggleAllergen = (allergen: string) => {
    setSelectedAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((a) => a !== allergen)
        : [...prev, allergen]
    )
  }

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    )
  }

  const toggleDailyDozen = (cat: string) => {
    setSelectedDailyDozen((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedAllergens(userAllergens)
    setSelectedCategories([])
    setSelectedDailyDozen([])
    setCalorieRange([0, 1000])
    setVeganOnly(false)
    setVegetarianOnly(false)
    setMaxPrepTime(null)
  }

  const activeFilterCount =
    (searchQuery ? 1 : 0) +
    (selectedAllergens.length > userAllergens.length
      ? selectedAllergens.length - userAllergens.length
      : 0) +
    selectedCategories.length +
    selectedDailyDozen.length +
    (veganOnly ? 1 : 0) +
    (vegetarianOnly ? 1 : 0) +
    (maxPrepTime !== null ? 1 : 0) +
    (calorieRange[0] > 0 || calorieRange[1] < 1000 ? 1 : 0)

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Quick Filters */}
      <div>
        <h4 className="font-medium mb-3 text-sm">Quick Filters</h4>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={veganOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setVeganOnly(!veganOnly)}
            className={veganOnly ? "bg-emerald-600" : "bg-transparent"}
          >
            <Leaf className="h-3 w-3 mr-1" />
            Vegan
          </Button>
          <Button
            variant={vegetarianOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setVegetarianOnly(!vegetarianOnly)}
            className={vegetarianOnly ? "bg-green-600" : "bg-transparent"}
          >
            <Heart className="h-3 w-3 mr-1" />
            Vegetarian
          </Button>
        </div>
      </div>

      {/* Meal Category */}
      <div>
        <h4 className="font-medium mb-3 text-sm">Meal Type</h4>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((cat) => (
            <Badge
              key={cat.id}
              variant={selectedCategories.includes(cat.id) ? "default" : "outline"}
              className={`cursor-pointer ${
                selectedCategories.includes(cat.id)
                  ? "bg-emerald-600"
                  : "hover:bg-muted"
              }`}
              onClick={() => toggleCategory(cat.id)}
            >
              {cat.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Allergens to Avoid */}
      <div>
        <h4 className="font-medium mb-3 text-sm">Allergens to Avoid</h4>
        <div className="flex flex-wrap gap-2">
          {ALLERGEN_OPTIONS.map((allergen) => (
            <Badge
              key={allergen}
              variant={selectedAllergens.includes(allergen) ? "destructive" : "outline"}
              className="cursor-pointer capitalize"
              onClick={() => toggleAllergen(allergen)}
            >
              {allergen}
              {selectedAllergens.includes(allergen) && (
                <X className="h-3 w-3 ml-1" />
              )}
            </Badge>
          ))}
        </div>
      </div>

      {/* Calorie Range */}
      <div>
        <h4 className="font-medium mb-3 text-sm flex items-center gap-2">
          <Flame className="h-4 w-4 text-orange-500" />
          Calories: {calorieRange[0]} - {calorieRange[1]} kcal
        </h4>
        <Slider
          value={calorieRange}
          min={0}
          max={1000}
          step={50}
          onValueChange={(value) => setCalorieRange(value as [number, number])}
          className="py-4"
        />
      </div>

      {/* Prep Time */}
      <div>
        <h4 className="font-medium mb-3 text-sm flex items-center gap-2">
          <Clock className="h-4 w-4 text-green-500" />
          Max Prep Time
        </h4>
        <div className="flex flex-wrap gap-2">
          {[15, 30, 45, 60].map((time) => (
            <Button
              key={time}
              variant={maxPrepTime === time ? "default" : "outline"}
              size="sm"
              onClick={() => setMaxPrepTime(maxPrepTime === time ? null : time)}
              className={maxPrepTime === time ? "bg-green-600" : "bg-transparent"}
            >
              {time} min
            </Button>
          ))}
        </div>
      </div>

      {/* Advanced - Daily Dozen */}
      <div>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2 font-medium text-sm text-muted-foreground hover:text-foreground"
        >
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
          Daily Dozen Categories
        </button>
        {showAdvanced && (
          <div className="mt-3 flex flex-wrap gap-2">
            {DAILY_DOZEN_CATEGORIES.map((cat) => (
              <Badge
                key={cat}
                variant={selectedDailyDozen.includes(cat) ? "default" : "outline"}
                className={`cursor-pointer text-xs ${
                  selectedDailyDozen.includes(cat)
                    ? "bg-green-600"
                    : "hover:bg-muted"
                }`}
                onClick={() => toggleDailyDozen(cat)}
              >
                {cat}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Clear Filters */}
      {activeFilterCount > 0 && (
        <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
          <X className="h-4 w-4 mr-2" />
          Clear All Filters ({activeFilterCount})
        </Button>
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Search Bar with Filter Button */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recipes by name or ingredient..."
            className="pl-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>

        {/* Mobile Filter Sheet */}
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="relative md:hidden bg-transparent">
              <Filter className="h-4 w-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-md">
            <SheetHeader>
              <SheetTitle>Filter Recipes</SheetTitle>
              <SheetDescription>
                Narrow down recipes based on your preferences
              </SheetDescription>
            </SheetHeader>
            <ScrollArea className="h-[calc(100vh-120px)] mt-4 pr-4">
              <FilterContent />
            </ScrollArea>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Filters */}
      <div className="hidden md:block">
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="secondary">{activeFilterCount} active</Badge>
                )}
              </span>
              {activeFilterCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-7 text-xs"
                >
                  Clear All
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <FilterContent />
          </CardContent>
        </Card>
      </div>

      {/* Active Filters Display (Mobile) */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2 md:hidden">
          {veganOnly && (
            <Badge className="bg-emerald-600">
              Vegan <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setVeganOnly(false)} />
            </Badge>
          )}
          {vegetarianOnly && (
            <Badge className="bg-green-600">
              Vegetarian <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setVegetarianOnly(false)} />
            </Badge>
          )}
          {selectedCategories.map((cat) => (
            <Badge key={cat} variant="secondary" className="capitalize">
              {cat} <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => toggleCategory(cat)} />
            </Badge>
          ))}
          {maxPrepTime && (
            <Badge variant="secondary">
              Max {maxPrepTime}min <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setMaxPrepTime(null)} />
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}

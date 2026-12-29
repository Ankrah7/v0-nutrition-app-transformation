"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Search,
  Filter,
  Clock,
  Flame,
  Users,
  Leaf,
  Heart,
  ArrowLeft,
  ChefHat,
  X,
  SlidersHorizontal,
  BookOpen,
  UtensilsCrossed,
  ExternalLink,
  ShoppingCart,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"

interface Recipe {
  id: string
  name: string
  description: string
  category: string
  categories: string[]
  is_vegan: boolean
  is_vegetarian: boolean
  vegetarian_type: string
  diet_type: string
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  prep_time_minutes: number
  servings: number
  serving_size: string
  ingredients: { name: string; amount: string; unit: string }[]
  instructions: { step: number; text: string }[]
  custom_nutrients: { name: string; value: number; unit: string }[]
  allergens: string[]
  daily_dozen_categories: string[]
  health_tags: string[]
  image_url: string
  recipe_url: string
  order_url: string
  created_at: string
}

const CATEGORIES = [
  "all",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Snack",
  "Dessert",
  "Smoothie",
  "Soup",
  "Salad",
  "Main Course",
  "Side Dish",
]

const DIETARY_OPTIONS = [
  { value: "all", label: "All Diets" },
  { value: "vegan", label: "Vegan" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "ovo-vegetarian", label: "Ovo-Vegetarian" },
  { value: "lacto-ovo-vegetarian", label: "Lacto-Ovo-Vegetarian" },
  { value: "pescetarian", label: "Pescetarian" },
  { value: "flexitarian", label: "Flexitarian" },
  { value: "omnivore", label: "Omnivore" },
]

const SORT_OPTIONS = [
  { value: "name", label: "Name (A-Z)" },
  { value: "newest", label: "Newest First" },
  { value: "prep_time", label: "Quickest" },
  { value: "calories", label: "Lowest Calories" },
]

const ALLERGENS = [
  "Gluten",
  "Dairy",
  "Eggs",
  "Nuts",
  "Peanuts",
  "Soy",
  "Shellfish",
  "Fish",
  "Sesame",
]

export default function RecipesPage() {
  const supabase = createClient()
  const { toast } = useToast()
  
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedDiet, setSelectedDiet] = useState("all")
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([])
  const [maxPrepTime, setMaxPrepTime] = useState<number>(120)
  const [maxCalories, setMaxCalories] = useState<number>(1000)
  const [sortBy, setSortBy] = useState("name")
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [user, setUser] = useState<any>(null)

  // Fetch user and favorites
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      
      if (user) {
        const { data: favs } = await supabase
          .from("recipe_favorites")
          .select("recipe_id")
          .eq("user_id", user.id)
        
        if (favs) {
          setFavorites(new Set(favs.map(f => f.recipe_id)))
        }
      }
    }
    fetchUser()
  }, [])

  // Fetch recipes
  const fetchRecipes = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.set("search", searchQuery)
      if (selectedCategory !== "all") params.set("category", selectedCategory)
      if (selectedDiet !== "all") params.set("dietaryPreference", selectedDiet)
      if (selectedAllergens.length > 0) params.set("allergens", selectedAllergens.join(","))
      if (maxPrepTime < 120) params.set("maxPrepTime", maxPrepTime.toString())
      if (maxCalories < 1000) params.set("maxCalories", maxCalories.toString())
      params.set("sortBy", sortBy)

      const response = await fetch(`/api/recipes?${params.toString()}`)
      const data = await response.json()
      
      if (data.recipes) {
        setRecipes(data.recipes)
      }
    } catch (error) {
      console.error("Error fetching recipes:", error)
      toast({
        title: "Error",
        description: "Failed to load recipes",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [searchQuery, selectedCategory, selectedDiet, selectedAllergens, maxPrepTime, maxCalories, sortBy, toast])

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchRecipes()
    }, 300)
    return () => clearTimeout(debounce)
  }, [fetchRecipes])

  // Toggle favorite
  const toggleFavorite = async (recipeId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save favorites",
        variant: "destructive",
      })
      return
    }

    const isFavorite = favorites.has(recipeId)
    
    if (isFavorite) {
      await supabase
        .from("recipe_favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId)
      
      setFavorites(prev => {
        const next = new Set(prev)
        next.delete(recipeId)
        return next
      })
      toast({ title: "Removed from favorites" })
    } else {
      await supabase
        .from("recipe_favorites")
        .insert({ user_id: user.id, recipe_id: recipeId })
      
      setFavorites(prev => new Set(prev).add(recipeId))
      toast({ title: "Added to favorites" })
    }
  }

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("")
    setSelectedCategory("all")
    setSelectedDiet("all")
    setSelectedAllergens([])
    setMaxPrepTime(120)
    setMaxCalories(1000)
    setSortBy("name")
  }

  const hasActiveFilters =
    searchQuery ||
    selectedCategory !== "all" ||
    selectedDiet !== "all" ||
    selectedAllergens.length > 0 ||
    maxPrepTime < 120 ||
    maxCalories < 1000

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedDiet !== "all" ? 1 : 0) +
    selectedAllergens.length +
    (maxPrepTime < 120 ? 1 : 0) +
    (maxCalories < 1000 ? 1 : 0)

  return (
    <div className="min-h-screen bg-background pb-10">
      {/* Header */}
      <div className="bg-primary text-primary-foreground">
        <div className="container-responsive py-8 sm:py-10">
          <Button
            asChild
            variant="ghost"
            className="-ml-2 mb-4 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          </Button>
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-primary-foreground/15 p-3">
              <Leaf className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Plant-based recipes</h1>
              <p className="mt-1 text-sm text-primary-foreground/80 sm:text-base">
                Discover delicious, nutritious recipes for every meal
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="sticky top-16 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:top-[4.5rem] lg:top-20">
        <div className="container-responsive py-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search recipes..."
                aria-label="Search recipes"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 bg-background pl-10"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 p-0"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-11 w-[160px] bg-background" aria-label="Sort recipes">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-11 gap-2 bg-background">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <Badge className="ml-1 flex h-5 min-w-5 items-center justify-center border-transparent bg-primary px-1.5 text-primary-foreground">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filter Recipes</SheetTitle>
                  <SheetDescription>
                    Narrow down recipes based on your preferences
                  </SheetDescription>
                </SheetHeader>
                
                <div className="space-y-6 mt-6">
                  {/* Category Filter */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Category</Label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat} value={cat}>
                            {cat === "all" ? "All Categories" : cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Dietary Filter */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Dietary Preference</Label>
                    <Select value={selectedDiet} onValueChange={setSelectedDiet}>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select diet" />
                      </SelectTrigger>
                      <SelectContent>
                        {DIETARY_OPTIONS.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Prep Time Slider */}
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <Label className="text-sm font-medium">Max Prep Time</Label>
                      <span className="text-sm text-muted-foreground">
                        {maxPrepTime >= 120 ? "Any" : `${maxPrepTime} min`}
                      </span>
                    </div>
                    <Slider
                      value={[maxPrepTime]}
                      onValueChange={([val]) => setMaxPrepTime(val)}
                      max={120}
                      min={5}
                      step={5}
                      className="py-2"
                    />
                  </div>

                  {/* Calories Slider */}
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <Label className="text-sm font-medium">Max Calories</Label>
                      <span className="text-sm text-muted-foreground">
                        {maxCalories >= 1000 ? "Any" : `${maxCalories} kcal`}
                      </span>
                    </div>
                    <Slider
                      value={[maxCalories]}
                      onValueChange={([val]) => setMaxCalories(val)}
                      max={1000}
                      min={100}
                      step={50}
                      className="py-2"
                    />
                  </div>

                  {/* Allergens */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Exclude Allergens</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {ALLERGENS.map(allergen => (
                        <div key={allergen} className="flex items-center space-x-2">
                          <Checkbox
                            id={allergen}
                            checked={selectedAllergens.includes(allergen)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedAllergens([...selectedAllergens, allergen])
                              } else {
                                setSelectedAllergens(selectedAllergens.filter(a => a !== allergen))
                              }
                            }}
                          />
                          <Label htmlFor={allergen} className="text-sm">
                            {allergen}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Clear Filters */}
                  {hasActiveFilters && (
                    <Button
                      variant="outline"
                      className="w-full bg-transparent"
                      onClick={clearFilters}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Clear All Filters
                    </Button>
                  )}
                </div>
              </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>

      <div className="container-responsive py-6">
        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {selectedCategory !== "all" && (
              <Badge variant="secondary" className="gap-1 pr-1">
                {selectedCategory}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${selectedCategory} category filter`}
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => setSelectedCategory("all")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}
            {selectedDiet !== "all" && (
              <Badge variant="secondary" className="gap-1 pr-1">
                {DIETARY_OPTIONS.find((option) => option.value === selectedDiet)?.label ?? selectedDiet}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Remove dietary filter"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => setSelectedDiet("all")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}
            {selectedAllergens.map((allergen) => (
              <Badge key={allergen} variant="secondary" className="gap-1 pr-1">
                No {allergen}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Stop excluding ${allergen}`}
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => setSelectedAllergens(selectedAllergens.filter((a) => a !== allergen))}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
            {maxPrepTime < 120 && (
              <Badge variant="secondary" className="gap-1 pr-1">
                Under {maxPrepTime} min
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Remove prep time filter"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => setMaxPrepTime(120)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}
            {maxCalories < 1000 && (
              <Badge variant="secondary" className="gap-1 pr-1">
                Under {maxCalories} kcal
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Remove calorie filter"
                  className="h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => setMaxCalories(1000)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )}
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 px-2 text-xs">
                Clear all
              </Button>
            )}
          </div>
        )}

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {loading ? "Loading recipes..." : `${recipes.length} recipe${recipes.length !== 1 ? "s" : ""} found`}
          </p>
        </div>

        {/* Recipe Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardHeader className="space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-4">
              <BookOpen className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No recipes found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your filters or search terms
            </p>
            <Button onClick={clearFilters} variant="outline" className="bg-transparent">
              Clear all filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recipes.map((recipe) => (
              <Card
                key={recipe.id}
                className="group flex h-full cursor-pointer flex-col overflow-hidden bg-card transition-shadow duration-300 hover:shadow-lg"
                onClick={() => {
                  setSelectedRecipe(recipe)
                  setIsDetailOpen(true)
                }}
              >
                <div className="relative h-48 shrink-0 overflow-hidden">
                  {recipe.image_url ? (
                    <Image
                      src={recipe.image_url || "/placeholder.svg"}
                      alt={recipe.name}
                      fill
                      sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-secondary">
                      <ChefHat className="h-16 w-16 text-primary/40" />
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={
                      favorites.has(recipe.id)
                        ? `Remove ${recipe.name} from favorites`
                        : `Save ${recipe.name} to favorites`
                    }
                    aria-pressed={favorites.has(recipe.id)}
                    className="absolute left-3 top-3 h-8 w-8 rounded-full bg-background/90 hover:bg-background"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(recipe.id)
                    }}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favorites.has(recipe.id) ? "fill-destructive text-destructive" : "text-muted-foreground"
                      }`}
                    />
                  </Button>
                </div>

                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedRecipe(recipe)
                        setIsDetailOpen(true)
                      }}
                      className="line-clamp-2 rounded-sm text-left font-semibold transition-colors group-hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {recipe.name}
                    </button>
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {recipe.description || recipe.category}
                  </CardDescription>
                  {recipe.health_tags && recipe.health_tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {recipe.health_tags.slice(0, 3).map((tag: string) => (
                        <Badge
                          key={tag}
                          className="border-transparent bg-primary/10 text-xs text-primary hover:bg-primary/10"
                        >
                          {tag}
                        </Badge>
                      ))}
                      {recipe.health_tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{recipe.health_tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </CardHeader>

                <CardContent className="mt-auto">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    {recipe.prep_time_minutes && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{recipe.prep_time_minutes} min</span>
                      </div>
                    )}
                    {recipe.calories && (
                      <div className="flex items-center gap-1">
                        <Flame className="h-4 w-4" />
                        <span>{recipe.calories} kcal</span>
                      </div>
                    )}
                    {recipe.servings && (
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{recipe.servings}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Recipe Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedRecipe && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <DialogTitle className="text-2xl">{selectedRecipe.name}</DialogTitle>
                    <DialogDescription className="mt-2">
                      {selectedRecipe.description}
                    </DialogDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    aria-label={
                      favorites.has(selectedRecipe.id)
                        ? `Remove ${selectedRecipe.name} from favorites`
                        : `Save ${selectedRecipe.name} to favorites`
                    }
                    aria-pressed={favorites.has(selectedRecipe.id)}
                    onClick={() => toggleFavorite(selectedRecipe.id)}
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        favorites.has(selectedRecipe.id) ? "fill-destructive text-destructive" : "text-muted-foreground"
                      }`}
                    />
                  </Button>
                </div>
              </DialogHeader>

              {selectedRecipe.image_url && (
                <div className="relative h-64 rounded-lg overflow-hidden">
                  <Image
                    src={selectedRecipe.image_url || "/placeholder.svg"}
                    alt={selectedRecipe.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Quick Info */}
              <div className="flex flex-wrap gap-4 py-4 border-b">
                {selectedRecipe.prep_time_minutes && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>{selectedRecipe.prep_time_minutes} minutes</span>
                  </div>
                )}
                {selectedRecipe.calories && (
                  <div className="flex items-center gap-2 text-sm">
                    <Flame className="h-4 w-4 text-orange-600" />
                    <span>{selectedRecipe.calories} calories</span>
                  </div>
                )}
                {selectedRecipe.servings && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-green-600" />
                    <span>{selectedRecipe.servings} servings</span>
                  </div>
                )}
{selectedRecipe.is_vegan && (
                  <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    <Leaf className="h-3 w-3 mr-1" />
                    Vegan
                  </Badge>
                )}
                {selectedRecipe.is_vegetarian && !selectedRecipe.is_vegan && (
                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                    Vegetarian
                  </Badge>
                )}
                {selectedRecipe.diet_type && selectedRecipe.diet_type !== "all" && (
                  <Badge variant="outline" className="capitalize">
                    {selectedRecipe.diet_type.replace(/-/g, ' ')}
                  </Badge>
                )}
                </div>

              {/* Health Tags */}
              {selectedRecipe.health_tags && selectedRecipe.health_tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedRecipe.health_tags.map((tag: string) => (
                    <Badge key={tag} className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
              
              {/* Categories */}
              {selectedRecipe.categories && selectedRecipe.categories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedRecipe.categories.map((cat: string) => (
                    <Badge key={cat} variant="secondary" className="capitalize">
                      {cat}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Nutrition Info */}
              {(selectedRecipe.protein_g || selectedRecipe.carbs_g || selectedRecipe.fat_g) && (
                <div className="py-4 border-b">
                  <h4 className="font-semibold mb-3">Nutrition per serving</h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {selectedRecipe.protein_g || 0}g
                      </div>
                      <div className="text-xs text-muted-foreground">Protein</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold text-amber-600">
                        {selectedRecipe.carbs_g || 0}g
                      </div>
                      <div className="text-xs text-muted-foreground">Carbs</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {selectedRecipe.fat_g || 0}g
                      </div>
                      <div className="text-xs text-muted-foreground">Fat</div>
                    </div>
                    <div className="text-center p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-bold text-emerald-600">
                        {selectedRecipe.fiber_g || 0}g
                      </div>
                      <div className="text-xs text-muted-foreground">Fiber</div>
                    </div>
                  </div>

                  {/* Custom Nutrients */}
                  {selectedRecipe.custom_nutrients && selectedRecipe.custom_nutrients.length > 0 && (
                    <div className="mt-4">
                      <h5 className="text-sm font-medium text-muted-foreground mb-2">Additional Nutrients</h5>
                      <div className="grid grid-cols-3 gap-2">
                        {selectedRecipe.custom_nutrients.map((nutrient, idx) => (
                          <div key={idx} className="text-center p-2 bg-muted/50 rounded-lg border">
                            <div className="text-lg font-semibold text-foreground">
                              {nutrient.value}{nutrient.unit}
                            </div>
                            <div className="text-xs text-muted-foreground">{nutrient.name}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Ingredients */}
              {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 && (
                <div className="py-4 border-b">
                  <h4 className="font-semibold mb-3">Ingredients</h4>
                  <ul className="space-y-2">
                    {selectedRecipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                        <span>
                          {ing.amount} {ing.unit} {ing.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Instructions */}
              {selectedRecipe.instructions && selectedRecipe.instructions.length > 0 && (
                <div className="py-4 border-b">
                  <h4 className="font-semibold mb-3">Instructions</h4>
                  <ol className="space-y-4">
                    {selectedRecipe.instructions
                      .sort((a, b) => a.step - b.step)
                      .map((instruction) => (
                        <li key={instruction.step} className="flex gap-4">
                          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                            {instruction.step}
                          </span>
                          <p className="text-sm leading-relaxed pt-1">{instruction.text}</p>
                        </li>
                      ))}
                  </ol>
                </div>
              )}

              {/* Allergens */}
              {selectedRecipe.allergens && selectedRecipe.allergens.length > 0 && (
                <div className="py-4 border-b">
                  <h4 className="font-semibold mb-3">Allergens</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecipe.allergens.map(allergen => (
                      <Badge key={allergen} variant="destructive">
                        {allergen}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Daily Dozen Categories */}
              {selectedRecipe.daily_dozen_categories && selectedRecipe.daily_dozen_categories.length > 0 && (
                <div className="py-4 border-b">
                  <h4 className="font-semibold mb-3">Daily Dozen Categories</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecipe.daily_dozen_categories.map(cat => (
                      <Badge key={cat} className="border-transparent bg-primary/10 text-primary hover:bg-primary/10">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                {selectedRecipe.recipe_url && (
                  <a
                    href={selectedRecipe.recipe_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button className="w-full">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View full recipe
                    </Button>
                  </a>
                )}
                {selectedRecipe.order_url && (
                  <a
                    href={selectedRecipe.order_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1"
                  >
                    <Button variant="outline" className="w-full bg-transparent">
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Order Ingredients
                    </Button>
                  </a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

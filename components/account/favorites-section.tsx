"use client"

import React from "react"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Heart, ExternalLink, Trash2, UtensilsCrossed, Clock, Flame, Users, Leaf, ShoppingCart, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Recipe {
  id: string
  name: string
  description: string
  image_url: string
  calories: number
  prep_time_minutes: number
  recipe_url: string
  servings: number
  serving_size: string
  is_vegan: boolean
  is_vegetarian: boolean
  diet_type: string
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  ingredients: { name: string; amount: string; unit: string }[]
  instructions: { step: number; text: string }[]
  allergens: string[]
  daily_dozen_categories: string[]
  health_tags: string[]
  order_url: string
}

interface FavoriteRecipe {
  id: string
  recipe_id: string
  created_at: string
  recipe: Recipe
}

export function FavoritesSection() {
  const [favorites, setFavorites] = useState<FavoriteRecipe[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const { toast } = useToast()

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    async function loadFavorites() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from("recipe_favorites")
        .select(`
          id,
          recipe_id,
          created_at,
          recipe:recipes(
            id, name, description, image_url, calories, prep_time_minutes, recipe_url,
            servings, serving_size, is_vegan, is_vegetarian, diet_type,
            protein_g, carbs_g, fat_g, fiber_g, ingredients, instructions,
            allergens, daily_dozen_categories, health_tags, order_url
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (!error && data) {
        setFavorites(data as unknown as FavoriteRecipe[])
      }
      setLoading(false)
    }

    loadFavorites()
  }, [supabase])

  const removeFavorite = async (favoriteId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const { error } = await supabase.from("recipe_favorites").delete().eq("id", favoriteId)

    if (!error) {
      setFavorites(favorites.filter((f) => f.id !== favoriteId))
      if (selectedRecipe) {
        const removedFav = favorites.find(f => f.id === favoriteId)
        if (removedFav && removedFav.recipe?.id === selectedRecipe.id) {
          setSelectedRecipe(null)
        }
      }
      toast({
        title: "Removed from favorites",
        description: "Recipe has been removed from your favorites",
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" />
                Favorite Recipes
              </CardTitle>
              <CardDescription>Your saved favorite recipes for quick access</CardDescription>
            </div>
            {favorites.length > 0 && (
              <Link href="/recipes">
                <Button variant="outline" size="sm" className="bg-transparent">
                  <UtensilsCrossed className="h-4 w-4 mr-2" />
                  Browse All
                </Button>
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {favorites.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No favorite recipes yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Browse recipes and click the heart icon to save your favorites
              </p>
              <Link href="/recipes">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <UtensilsCrossed className="h-4 w-4 mr-2" />
                  Explore Recipes
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {favorites.map((favorite) => (
                <div
                  key={favorite.id}
                  className="flex items-center gap-4 p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedRecipe(favorite.recipe)}
                >
                  <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={favorite.recipe?.image_url || "/placeholder.svg?height=80&width=80&query=healthy food"}
                      alt={favorite.recipe?.name || "Recipe"}
                      fill
                      className="object-cover"
                    />
                    {favorite.recipe?.is_vegan && (
                      <div className="absolute top-1 left-1 bg-green-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                        <Leaf className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate text-sm sm:text-base">{favorite.recipe?.name}</h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Flame className="h-3 w-3" />
                        {favorite.recipe?.calories || 0} cal
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {favorite.recipe?.prep_time_minutes || 0} min
                      </span>
                      {favorite.recipe?.servings && (
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {favorite.recipe.servings}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedRecipe(favorite.recipe)
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => removeFavorite(favorite.id, e)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 h-8 w-8"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recipe Detail Dialog */}
      <Dialog open={!!selectedRecipe} onOpenChange={(open) => !open && setSelectedRecipe(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedRecipe && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl sm:text-2xl text-green-800 dark:text-green-300">
                  {selectedRecipe.name}
                </DialogTitle>
                <DialogDescription className="text-sm">
                  {selectedRecipe.description}
                </DialogDescription>
              </DialogHeader>

              {/* Recipe Image */}
              {selectedRecipe.image_url && (
                <div className="relative h-48 sm:h-64 rounded-lg overflow-hidden">
                  <Image
                    src={selectedRecipe.image_url || "/placeholder.svg"}
                    alt={selectedRecipe.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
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
                  {selectedRecipe.health_tags.map((tag) => (
                    <Badge key={tag} className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Daily Dozen */}
              {selectedRecipe.daily_dozen_categories && selectedRecipe.daily_dozen_categories.length > 0 && (
                <div className="py-4 border-b">
                  <h4 className="font-semibold mb-2">Daily Dozen Categories</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecipe.daily_dozen_categories.map((cat) => (
                      <Badge key={cat} variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Info */}
              <div className="grid grid-cols-3 gap-4 py-4 border-y">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-orange-600">
                    <Flame className="h-4 w-4" />
                    <span className="font-semibold">{selectedRecipe.calories || 0}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Calories</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-green-600">
                    <Clock className="h-4 w-4" />
                    <span className="font-semibold">{selectedRecipe.prep_time_minutes || 0}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Minutes</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-emerald-600">
                    <Users className="h-4 w-4" />
                    <span className="font-semibold">{selectedRecipe.servings || 1}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Servings</p>
                </div>
              </div>

              {/* Nutrition */}
              <div className="py-4 border-b">
                <h4 className="font-semibold mb-3">Nutrition per Serving</h4>
                <div className="grid grid-cols-4 gap-2 text-center text-sm">
                  <div className="p-2 bg-muted rounded-lg">
                    <p className="font-semibold text-green-700 dark:text-green-400">{selectedRecipe.protein_g || 0}g</p>
                    <p className="text-xs text-muted-foreground">Protein</p>
                  </div>
                  <div className="p-2 bg-muted rounded-lg">
                    <p className="font-semibold text-amber-700 dark:text-amber-400">{selectedRecipe.carbs_g || 0}g</p>
                    <p className="text-xs text-muted-foreground">Carbs</p>
                  </div>
                  <div className="p-2 bg-muted rounded-lg">
                    <p className="font-semibold text-red-700 dark:text-red-400">{selectedRecipe.fat_g || 0}g</p>
                    <p className="text-xs text-muted-foreground">Fat</p>
                  </div>
                  <div className="p-2 bg-muted rounded-lg">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">{selectedRecipe.fiber_g || 0}g</p>
                    <p className="text-xs text-muted-foreground">Fiber</p>
                  </div>
                </div>
              </div>

              {/* Ingredients */}
              {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 && (
                <div className="py-4 border-b">
                  <h4 className="font-semibold mb-3">Ingredients</h4>
                  <ul className="space-y-2">
                    {selectedRecipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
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
                          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 flex items-center justify-center font-semibold text-sm">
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
                  <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-400">Allergens</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRecipe.allergens.map((allergen) => (
                      <Badge key={allergen} variant="outline" className="border-amber-300 text-amber-700 dark:text-amber-400">
                        {allergen}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                {selectedRecipe.recipe_url && (
                  <Button className="flex-1 bg-green-600 hover:bg-green-700" asChild>
                    <a href={selectedRecipe.recipe_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Full Recipe
                    </a>
                  </Button>
                )}
                {selectedRecipe.order_url && (
                  <Button variant="outline" className="flex-1 bg-transparent" asChild>
                    <a href={selectedRecipe.order_url} target="_blank" rel="noopener noreferrer">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Order Ingredients
                    </a>
                  </Button>
                )}
                <Link href="/recipes" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent">
                    <UtensilsCrossed className="h-4 w-4 mr-2" />
                    Browse All Recipes
                  </Button>
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

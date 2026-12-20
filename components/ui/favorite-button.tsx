"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createBrowserClient } from "@supabase/ssr"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

interface FavoriteButtonProps {
  recipeId: string
  className?: string
  size?: "sm" | "default" | "lg" | "icon"
}

export function FavoriteButton({ recipeId, className, size = "icon" }: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const { toast } = useToast()

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    async function checkFavorite() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      setUserId(user.id)

      const { data } = await supabase
        .from("recipe_favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("recipe_id", recipeId)
        .single()

      setIsFavorite(!!data)
      setLoading(false)
    }

    checkFavorite()
  }, [recipeId, supabase])

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!userId) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save favorites",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    if (isFavorite) {
      const { error } = await supabase.from("recipe_favorites").delete().eq("user_id", userId).eq("recipe_id", recipeId)

      if (!error) {
        setIsFavorite(false)
        toast({
          title: "Removed from favorites",
          description: "Recipe removed from your favorites",
        })
      }
    } else {
      const { error } = await supabase.from("recipe_favorites").insert({ user_id: userId, recipe_id: recipeId })

      if (!error) {
        setIsFavorite(true)
        toast({
          title: "Added to favorites",
          description: "Recipe saved to your favorites",
        })
      }
    }

    setLoading(false)
  }

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={toggleFavorite}
      disabled={loading}
      className={cn("transition-all", isFavorite && "text-red-500 hover:text-red-600", className)}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} />
    </Button>
  )
}

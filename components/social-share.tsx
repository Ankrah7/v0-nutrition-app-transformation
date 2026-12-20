"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import {
  Share2,
  Copy,
  Twitter,
  Facebook,
  Mail,
  MessageCircle,
  Link2,
  Check,
  Download,
} from "lucide-react"

interface SocialShareProps {
  title: string
  description?: string
  url?: string
  type: "recipe" | "meal-plan" | "achievement"
  imageUrl?: string
  stats?: {
    calories?: number
    fiber?: number
    protein?: number
  }
}

export function SocialShare({
  title,
  description,
  url,
  type,
  imageUrl,
  stats,
}: SocialShareProps) {
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [copied, setCopied] = useState(false)

  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "")
  const encodedUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(title)
  const encodedDescription = encodeURIComponent(
    description || `Check out this ${type} on VitaVege!`
  )

  const shareText = type === "achievement"
    ? `I just achieved "${title}" on VitaVege! Join me on my plant-based nutrition journey.`
    : type === "meal-plan"
    ? `Check out my ${title} meal plan on VitaVege! ${stats?.calories ? `${stats.calories} calories/day` : ""}`
    : `${title} - ${description || "A delicious plant-based recipe"}`

  const encodedShareText = encodeURIComponent(shareText)

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodedShareText}&url=${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShareText}`,
    whatsapp: `https://wa.me/?text=${encodedShareText}%20${encodedUrl}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedShareText}%0A%0A${encodedUrl}`,
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast({
        title: "Link copied!",
        description: "The link has been copied to your clipboard.",
      })
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please try again or copy the link manually.",
        variant: "destructive",
      })
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: shareText,
          url: shareUrl,
        })
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setShowLinkDialog(true)
        }
      }
    } else {
      setShowLinkDialog(true)
    }
  }

  const openShareLink = (platform: keyof typeof shareLinks) => {
    window.open(shareLinks[platform], "_blank", "noopener,noreferrer,width=600,height=400")
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="bg-transparent">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {/* Native Share (if available) */}
          {typeof navigator !== "undefined" && navigator.share && (
            <>
              <DropdownMenuItem onClick={handleNativeShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share...
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}

          {/* Social Platforms */}
          <DropdownMenuItem onClick={() => openShareLink("twitter")}>
            <Twitter className="h-4 w-4 mr-2" />
            Twitter / X
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openShareLink("facebook")}>
            <Facebook className="h-4 w-4 mr-2" />
            Facebook
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openShareLink("whatsapp")}>
            <MessageCircle className="h-4 w-4 mr-2" />
            WhatsApp
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openShareLink("email")}>
            <Mail className="h-4 w-4 mr-2" />
            Email
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Copy Link */}
          <DropdownMenuItem onClick={copyToClipboard}>
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-2 text-green-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-2" />
                Copy Link
              </>
            )}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Link Copy Dialog */}
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share {type}</DialogTitle>
            <DialogDescription>
              Copy the link below to share this {type} with others.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="share-link">Link</Label>
              <div className="flex gap-2">
                <Input
                  id="share-link"
                  value={shareUrl}
                  readOnly
                  className="flex-1"
                />
                <Button onClick={copyToClipboard} variant="outline" className="bg-transparent">
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openShareLink("twitter")}
                className="bg-transparent"
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openShareLink("facebook")}
                className="bg-transparent"
              >
                <Facebook className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openShareLink("whatsapp")}
                className="bg-transparent"
              >
                <MessageCircle className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => openShareLink("email")}
                className="bg-transparent"
              >
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

// Shareable Achievement Card
interface ShareableAchievementProps {
  title: string
  description: string
  icon: React.ReactNode
  date: string
  stats?: Record<string, string | number>
}

export function ShareableAchievement({
  title,
  description,
  icon,
  date,
  stats,
}: ShareableAchievementProps) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 p-6 text-white">
      <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-20">
        <div className="w-full h-full rounded-full bg-white" />
      </div>
      <div className="relative">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-full bg-white/20">{icon}</div>
          <div>
            <h3 className="font-bold text-lg">{title}</h3>
            <p className="text-emerald-100 text-sm">{description}</p>
          </div>
        </div>
        {stats && (
          <div className="flex flex-wrap gap-4 mb-4">
            {Object.entries(stats).map(([key, value]) => (
              <div key={key} className="text-center">
                <div className="text-2xl font-bold">{value}</div>
                <div className="text-xs text-emerald-100 capitalize">{key}</div>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-100">{date}</span>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold">VitaVege</span>
            <span className="text-emerald-200">Nutrition</span>
          </div>
        </div>
      </div>
    </div>
  )
}

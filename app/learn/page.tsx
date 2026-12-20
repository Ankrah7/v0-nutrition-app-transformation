"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { BookOpen, Heart, Leaf, Target, ExternalLink, Star, ArrowRight, Newspaper } from "lucide-react"
import Link from "next/link"

interface BlogPost {
  id: string
  title: string
  description: string | null
  category: string
  image_url: string | null
  external_link: string
  is_featured: boolean
  author: string | null
  published_at: string
}

export default function Learn() {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [featuredPosts, setFeaturedPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBlogPosts()
  }, [selectedCategory])

  const fetchBlogPosts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedCategory !== "all") {
        params.set("category", selectedCategory)
      }

      const response = await fetch(`/api/blog-posts?${params}`)
      const data = await response.json()

      setBlogPosts(data.posts || [])
      setCategories(data.categories || [])
      setFeaturedPosts(data.posts?.filter((p: BlogPost) => p.is_featured) || [])
    } catch (error) {
      console.error("Error fetching blog posts:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" className="mb-4 bg-transparent">
              ← Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-green-800 dark:text-green-100 mb-2">Health Nuggets</h1>
          <p className="text-green-600 dark:text-green-400">Evidence-based information to help you optimize your health</p>
        </div>

        {/* Featured Blog Posts */}
        {featuredPosts.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Star className="h-5 w-5 text-amber-500" />
              <h2 className="text-xl font-semibold text-foreground">Featured Articles</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {featuredPosts.slice(0, 2).map((post) => (
                <a
                  key={post.id}
                  href={post.external_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300 border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50">
                    {post.image_url && (
                      <div className="relative h-40 overflow-hidden">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        <Badge className="absolute bottom-2 left-2 bg-amber-500 text-white">
                          {post.category}
                        </Badge>
                      </div>
                    )}
                    <CardHeader className={post.image_url ? "pt-3" : ""}>
                      <CardTitle className="text-lg text-amber-800 dark:text-amber-200 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors line-clamp-2">
                        {post.title}
                      </CardTitle>
                      {post.description && (
                        <CardDescription className="line-clamp-2">{post.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{post.author || "VitaVege"}</span>
                        <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          Read More <ExternalLink className="h-3 w-3" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Health Blog Feed Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {/*<div className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-emerald-600" />
              <h2 className="text-xl font-semibold text-foreground"></h2>
            </div>*/}
            {categories.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                  className="text-xs"
                >
                  All
                </Button>
                {categories.map((cat) => (
                  <Button
                    key={cat}
                    variant={selectedCategory === cat ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(cat)}
                    className="text-xs"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-32 w-full" />
                  <CardHeader>
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full mt-2" />
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : blogPosts.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {blogPosts.filter(p => !p.is_featured).map((post) => (
                <a
                  key={post.id}
                  href={post.external_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <Card className="h-full overflow-hidden hover:shadow-md transition-all duration-300 hover:border-emerald-300 dark:hover:border-emerald-700">
                    {post.image_url && (
                      <div className="relative h-32 overflow-hidden">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardHeader className={post.image_url ? "pt-3" : ""}>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="text-xs">
                          {post.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(post.published_at)}
                        </span>
                      </div>
                      <CardTitle className="text-base group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                        {post.title}
                      </CardTitle>
                      {post.description && (
                        <CardDescription className="line-clamp-2 text-sm">
                          {post.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
                        Read Article <ArrowRight className="h-3 w-3" />
                      </div>
                    </CardContent>
                  </Card>
                </a>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Newspaper className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No blog posts available yet.</p>
                <p className="text-sm text-muted-foreground mt-1">Check back soon for health tips and articles!</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Nutrition Guides - COMMENTED OUT
        <Tabs defaultValue="power-plate" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="power-plate">Power Plate</TabsTrigger>
            <TabsTrigger value="fiber">Fiber Benefits</TabsTrigger>
            <TabsTrigger value="labels">Reading Labels</TabsTrigger>
            <TabsTrigger value="tips">Health Tips</TabsTrigger>
          </TabsList>

          <TabsContent value="power-plate" className="space-y-6">
            ...Power Plate content...
          </TabsContent>

          <TabsContent value="fiber" className="space-y-6">
            ...Fiber Benefits content...
          </TabsContent>

          <TabsContent value="labels" className="space-y-6">
            ...Reading Labels content...
          </TabsContent>

          <TabsContent value="tips" className="space-y-6">
            ...Health Tips content...
          </TabsContent>
        </Tabs>
        */}

        {/* Footer
        <footer className="mt-12 pt-8 border-t border-green-200 dark:border-green-800">
          <div className="text-center text-sm text-muted-foreground">
            <p>Powered by evidence-based nutrition research</p>
            <p className="mt-1">VitaVege - Your partner in plant-based wellness</p>
          </div>
        </footer>*/}
      </div>
    </div>
  )
}

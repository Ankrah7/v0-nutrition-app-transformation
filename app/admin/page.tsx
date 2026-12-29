"use client"

import type React from "react"
import { Fragment, Suspense } from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"
import {
  Users,
  UtensilsCrossed,
  ShoppingCart,
  CalendarDays,
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Shield,
  ShieldCheck,
  LayoutDashboard,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Menu,
  X,
  Loader2,
  Link,
  ImageIcon,
  Tag,
  Scale,
  ExternalLink,
  Package,
  Eye,
  Check,
  Phone,
  Layers,
  Settings,
  ShoppingBag,
  ScanLine,
  BookOpen,
  FileText,
  Library,
} from "lucide-react"
import { BooksAdmin, FactsheetsAdmin } from "@/components/admin/books-factsheets-admin"
import { OrderingMethodsAdmin } from "@/components/admin/ordering-methods-admin"
import InventoryManagement from "@/components/ecommerce/inventory-management"

interface AppSettings {
  id?: number
  grocery_store_enabled: boolean
  nutrition_scanner_enabled: boolean
  updated_at?: string
}

interface GroceryItem {
  id: string
  name: string
  quantity: string
  category: string
  checked: boolean
  source?: string
  sourceId?: string
  sourceName?: string
  order_url?: string
}

interface GroceryCatalogItem {
  id: string
  name: string
  category: string
  default_quantity: string
  order_url: string | null
  image_url: string | null
  created_at: string
}

interface User {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  is_admin: boolean
  created_at: string
}

interface Recipe {
  id: string
  name: string
  category: string
  description: string | null
  calories: number | null
  is_vegan: boolean
  is_vegetarian: boolean
  vegetarian_type: string | null
  image_url: string | null
  serving_size: string | null
  servings: number | null
  prep_time_minutes: number | null
  allergens: string[] | null
  ingredients: any[] | null
  recipe_url: string | null
  order_url: string | null
  protein_g: number | null
  fat_g: number | null
  carbs_g: number | null
  fiber_g: number | null
  daily_dozen_categories: string[] | null
  created_at: string
}

interface MenuItem {
  id: number
  name: string
  category: string
  price: string
  in_stock: boolean
  image: string | null
  description: string | null
  serving_size: string | null
  calories: string | null
  tags: string[] | null
  order_link: string | null
  created_at: string
}

interface MealPlan {
  id: string
  user_id: string | null
  plan_name: string | null
  days_count: number
  created_at: string
}

interface BlogPost {
  id: string
  title: string
  description: string | null
  category: string
  image_url: string | null
  external_link: string
  is_featured: boolean
  is_published: boolean
  author: string | null
  published_at: string
  created_at: string
}

interface GroceryList {
  id: string
  user_id: string
  name: string
  items: GroceryItem[]
  bulk_order_url: string | null
  created_at: string
}

interface BookRecommendation {
  id: string
  title: string
  author: string | null
  description: string | null
  cover_image_url: string | null
  purchase_url: string | null
  preview_url: string | null
  health_goals: string[]
  body_organs: string[]
  category: string
  is_featured: boolean
  is_published: boolean
  created_at: string
}

interface FactsheetRecommendation {
  id: string
  title: string
  description: string | null
  thumbnail_url: string | null
  file_url: string | null
  external_link: string | null
  file_type: string
  health_goals: string[]
  body_organs: string[]
  category: string
  is_featured: boolean
  is_published: boolean
  download_count: number
  created_at: string
}

interface OrderingMethod {
  id: string
  name: string
  display_name: string
  description: string | null
  icon_name: string | null
  method_type: string
  is_enabled: boolean
  display_order: number
  config: Record<string, any>
  created_at: string
}

const RECIPE_CATEGORIES = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
  "dessert",
  "smoothie",
  "salad",
  "soup",
  "appetizer",
  "beverage",
]

const ALLERGENS = ["Gluten", "Dairy", "Eggs", "Soy", "Peanuts", "Tree Nuts", "Sesame", "Shellfish", "Fish", "Sulfites"]

const DAILY_DOZEN_CATEGORIES = [
  "Beans",
  "Berries",
  "Other Fruits",
  "Cruciferous Vegetables",
  "Greens",
  "Other Vegetables",
  "Flaxseeds",
  "Nuts & Seeds",
  "Herbs & Spices",
  "Whole Grains",
  "Beverages",
  "Exercise",
]

const DIET_TYPES = [
  { value: "all", label: "All" },
  { value: "vegan", label: "Vegan" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "flexitarian", label: "Flexitarian" },
  { value: "lacto-ovo-vegetarian", label: "Lacto-ovo Vegetarian" },
  { value: "ovo-vegetarian", label: "Ovo Vegetarian" },
  { value: "omnivore", label: "Omnivore" },
  ]

const HEALTH_TAGS = [
  "High Protein",
  "Low Carb",
  "High Fiber",
  "Gluten Free",
  "Nut Free",
  "Soy Free",
  "Oil Free",
  "Sugar Free",
  "Low Sodium",
  "Heart Healthy",
  "Diabetic Friendly",
  "Weight Loss",
  "Muscle Building",
  "Energy Boosting",
  "Anti-Inflammatory",
  "Gut Health",
]

const MENU_CATEGORIES = [
  "Soups",
  "Stews",
  "Rice Dishes",
  "Swallow",
  "Sides",
  "Beverages",
  "Salads",
  "Smoothies",
  "Snacks",
  "Desserts",
]

const GROCERY_CATEGORIES = [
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
  "Pantry",
  "Other",
]

const BLOG_CATEGORIES = [
  "Nutrition",
  "Daily Dozen",
  "Gut Health",
  "Heart Health",
  "Weight Loss",
  "Recipes",
  "Lifestyle",
  "Research",
  "General",
]

const HEALTH_GOALS_OPTIONS = [
  { id: "nutrition", label: "Nutrition" },
  { id: "fitness", label: "Fitness" },
  { id: "stress_management", label: "Stress Management" },
  { id: "restorative_sleep", label: "Restorative Sleep" },
  { id: "avoidance_of_risky_substances", label: "Avoidance of Risky Substances" },
  { id: "social_connection", label: "Social Connection" },
  { id: "weight_loss", label: "Weight Loss" },
  { id: "muscle_gain", label: "Muscle Gain" },
  { id: "heart_health", label: "Heart Health" },
  { id: "diabetes_management", label: "Diabetes Management" },
  { id: "energy_boost", label: "Energy Boost" },
  { id: "digestive_health", label: "Digestive Health" },
]

const BODY_ORGANS_OPTIONS = [
  { id: "heart", label: "Heart" },
  { id: "brain", label: "Brain" },
  { id: "lungs", label: "Lungs" },
  { id: "liver", label: "Liver" },
  { id: "kidneys", label: "Kidneys" },
  { id: "digestive_system", label: "Digestive System" },
  { id: "skin", label: "Skin" },
  { id: "bones_joints", label: "Bones & Joints" },
  { id: "eyes", label: "Eyes" },
  { id: "immune_system", label: "Immune System" },
]

const BOOK_CATEGORIES = [
  "General",
  "Nutrition",
  "Heart Health",
  "Gut Health",
  "Sleep",
  "Mental Health",
  "Fitness",
  "Cooking",
  "Weight Loss",
]

const FACTSHEET_CATEGORIES = [
  "General",
  "Nutrition",
  "Heart Health",
  "Gut Health",
  "Sleep",
  "Mental Health",
  "Fitness",
  "Daily Dozen",
]

function AdminPanelContent() {
  const router = useRouter()
  const pathname = usePathname()
  const { toast } = useToast()
  const supabase = useMemo(() => createClient(), [])

  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [activeTab, setActiveTab] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  // Dialog states
  const [isAddRecipeDialogOpen, setIsAddRecipeDialogOpen] = useState(false)
  const [isEditRecipeDialogOpen, setIsEditRecipeDialogOpen] = useState<string | null>(null)
  const [isAddMenuItemDialogOpen, setIsAddMenuItemDialogOpen] = useState(false)
  const [isEditMenuItemDialogOpen, setIsEditMenuItemDialogOpen] = useState<number | null>(null)
  const [viewingGroceryList, setViewingGroceryList] = useState<GroceryList | null>(null)
  const [editingGroceryItem, setEditingGroceryItem] = useState<{
    listId: string
    itemId: string
    orderUrl: string
  } | null>(null)
  const [isAddBlogPostDialogOpen, setIsAddBlogPostDialogOpen] = useState(false)
  const [isEditBlogPostDialogOpen, setIsEditBlogPostDialogOpen] = useState<string | null>(null)
  const [isAddBookDialogOpen, setIsAddBookDialogOpen] = useState(false)
  const [isEditBookDialogOpen, setIsEditBookDialogOpen] = useState<string | null>(null)
  const [isAddFactsheetDialogOpen, setIsAddFactsheetDialogOpen] = useState(false)
  const [isEditFactsheetDialogOpen, setIsEditFactsheetDialogOpen] = useState<string | null>(null)

  // Data states
  const [users, setUsers] = useState<User[]>([])
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([])
  const [groceryLists, setGroceryLists] = useState<GroceryList[]>([])
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [books, setBooks] = useState<BookRecommendation[]>([])
  const [factsheets, setFactsheets] = useState<FactsheetRecommendation[]>([])
  const [orderingMethods, setOrderingMethods] = useState<OrderingMethod[]>([])
  const [appSettings, setAppSettings] = useState<AppSettings>({
    grocery_store_enabled: false,
    nutrition_scanner_enabled: false,
  })
  const [savingSettings, setSavingSettings] = useState(false)

  // Stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRecipes: 0,
    totalMenuItems: 0,
    totalMealPlans: 0,
    totalGroceryLists: 0,
    totalBlogPosts: 0,
    activeAdmins: 0,
  })

  // Check admin access
  useEffect(() => {
    const checkAdmin = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.replace("/auth/login?redirect=/admin")
        return
      }

      const { data: profile } = await supabase.from("user_profiles").select("is_admin").eq("id", user.id).single()

      if (!profile?.is_admin) {
        toast({
          title: "Access Denied",
          description: "You don't have permission to access the admin panel.",
          variant: "destructive",
        })
        router.replace("/")
        return
      }

      setIsAdmin(true)
      setLoading(false)
      loadAllData()
      loadAppSettings()
    }

    checkAdmin()
  }, [supabase, router, toast])

  const loadAppSettings = async () => {
    try {
      const res = await fetch("/api/app-settings")
      if (res.ok) {
        const data = await res.json()
        setAppSettings(data)
      }
    } catch (error) {
      console.error("Error loading app settings:", error)
    }
  }

  const saveAppSettings = async (newSettings: AppSettings) => {
    setSavingSettings(true)
    try {
      const res = await fetch("/api/app-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSettings),
      })
      if (res.ok) {
        const data = await res.json()
        setAppSettings(data)
        toast({
          title: "Settings Saved",
          description: "App settings have been updated successfully.",
        })
      } else {
        throw new Error("Failed to save settings")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save app settings.",
        variant: "destructive",
      })
    } finally {
      setSavingSettings(false)
    }
  }

  const loadAllData = useCallback(async () => {
    const [usersRes, recipesRes, menuRes, mealPlansRes, groceryRes, blogRes, booksRes, factsheetsRes, orderingRes] = await Promise.all([
      supabase.from("user_profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("recipes").select("*").order("created_at", { ascending: false }),
      supabase.from("menu_items").select("*").order("created_at", { ascending: false }),
      supabase.from("saved_meal_plans").select("*").order("created_at", { ascending: false }),
      supabase.from("saved_grocery_lists").select("*").order("created_at", { ascending: false }),
      supabase.from("blog_posts").select("*").order("created_at", { ascending: false }),
      supabase.from("book_recommendations").select("*").order("created_at", { ascending: false }),
      supabase.from("factsheet_recommendations").select("*").order("created_at", { ascending: false }),
      supabase.from("ordering_methods").select("*").order("display_order", { ascending: true }),
    ])

    if (usersRes.data) setUsers(usersRes.data)
    if (recipesRes.data) setRecipes(recipesRes.data)
    if (menuRes.data) setMenuItems(menuRes.data)
    if (mealPlansRes.data) setMealPlans(mealPlansRes.data)
    if (groceryRes.data) setGroceryLists(groceryRes.data)
    if (blogRes.data) setBlogPosts(blogRes.data)
    if (booksRes.data) setBooks(booksRes.data)
    if (factsheetsRes.data) setFactsheets(factsheetsRes.data)
    if (orderingRes.data) setOrderingMethods(orderingRes.data)

    setStats({
      totalUsers: usersRes.data?.length || 0,
      totalRecipes: recipesRes.data?.length || 0,
      totalMenuItems: menuRes.data?.length || 0,
      totalMealPlans: mealPlansRes.data?.length || 0,
      totalGroceryLists: groceryRes.data?.length || 0,
      totalBlogPosts: blogRes.data?.length || 0,
      activeAdmins: usersRes.data?.filter((u) => u.is_admin).length || 0,
    })
  }, [supabase])

  // User management functions
  const toggleAdminStatus = async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase.from("user_profiles").update({ is_admin: !currentStatus }).eq("id", userId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: `Admin status ${!currentStatus ? "granted" : "revoked"}` })
      loadAllData()
    }
  }

  const deleteUser = async (userId: string) => {
    const { error } = await supabase.from("user_profiles").delete().eq("id", userId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "User deleted successfully" })
      loadAllData()
    }
  }

  // Recipe management
  const deleteRecipe = async (recipeId: string) => {
    const { error } = await supabase.from("recipes").delete().eq("id", recipeId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "Recipe deleted successfully" })
      loadAllData()
    }
  }

  // Menu item management
  const toggleMenuItemStock = async (itemId: number, currentStatus: boolean) => {
    const { error } = await supabase.from("menu_items").update({ in_stock: !currentStatus }).eq("id", itemId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: `Item marked as ${!currentStatus ? "in stock" : "out of stock"}` })
      loadAllData()
    }
  }

  const deleteMenuItem = async (itemId: number) => {
    const { error } = await supabase.from("menu_items").delete().eq("id", itemId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "Menu item deleted successfully" })
      loadAllData()
    }
  }

  // Delete meal plan
  const deleteMealPlan = async (planId: string) => {
    const { error } = await supabase.from("saved_meal_plans").delete().eq("id", planId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "Meal plan deleted successfully" })
      loadAllData()
    }
  }

  // Delete grocery list
  const deleteGroceryList = async (listId: string) => {
    const { error } = await supabase.from("saved_grocery_lists").delete().eq("id", listId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "Grocery list deleted successfully" })
      loadAllData()
    }
  }

  const updateGroceryListLink = async (listId: string, url: string) => {
    const { error } = await supabase.from("saved_grocery_lists").update({ bulk_order_url: url }).eq("id", listId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "Order link updated" })
      loadAllData()
    }
  }

  const updateGroceryItemOrderUrl = async (listId: string, itemId: string, orderUrl: string) => {
    const list = groceryLists.find((l) => l.id === listId)
    if (!list) return

    const updatedItems = list.items.map((item) => (item.id === itemId ? { ...item, order_url: orderUrl } : item))

    const { error } = await supabase.from("saved_grocery_lists").update({ items: updatedItems }).eq("id", listId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "Item order link updated" })
      setEditingGroceryItem(null)
      loadAllData()
      // Update the viewing list if it's open
      if (viewingGroceryList?.id === listId) {
        setViewingGroceryList({ ...list, items: updatedItems })
      }
    }
  }

  const updateAllGroceryItemLinks = async (listId: string, baseUrl: string) => {
    const list = groceryLists.find((l) => l.id === listId)
    if (!list) return

    const updatedItems = list.items.map((item) => ({
      ...item,
      order_url: `${baseUrl}${encodeURIComponent(item.name)}`,
    }))

    const { error } = await supabase
      .from("saved_grocery_lists")
      .update({ items: updatedItems, bulk_order_url: baseUrl })
      .eq("id", listId)

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } else {
      toast({ title: "Success", description: "All item links updated" })
      loadAllData()
      if (viewingGroceryList?.id === listId) {
        setViewingGroceryList({ ...list, items: updatedItems, bulk_order_url: baseUrl })
      }
    }
  }

  // Filter data based on search
  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.display_name?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const filteredRecipes = recipes.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const filteredMenuItems = menuItems.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const filteredGroceryLists = groceryLists.filter(
    (g) =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.items?.some((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const filteredBlogPosts = blogPosts.filter(
    (b) =>
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  // Blog post management
  const createBlogPost = async (postData: Partial<BlogPost>) => {
    try {
      const response = await fetch("/api/blog-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      })
      
      if (response.ok) {
        toast({ title: "Success", description: "Blog post created successfully" })
        setIsAddBlogPostDialogOpen(false)
        loadAllData()
      } else {
        throw new Error("Failed to create blog post")
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to create blog post", variant: "destructive" })
    }
  }

  const updateBlogPost = async (postData: Partial<BlogPost>) => {
    try {
      const response = await fetch("/api/blog-posts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      })
      
      if (response.ok) {
        toast({ title: "Success", description: "Blog post updated successfully" })
        setIsEditBlogPostDialogOpen(null)
        loadAllData()
      } else {
        throw new Error("Failed to update blog post")
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update blog post", variant: "destructive" })
    }
  }

  const deleteBlogPost = async (postId: string) => {
    try {
      const response = await fetch(`/api/blog-posts?id=${postId}`, {
        method: "DELETE",
      })
      
      if (response.ok) {
        toast({ title: "Success", description: "Blog post deleted successfully" })
        loadAllData()
      } else {
        throw new Error("Failed to delete blog post")
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete blog post", variant: "destructive" })
    }
  }

  const toggleBlogPostPublished = async (post: BlogPost) => {
    await updateBlogPost({ id: post.id, ...post, is_published: !post.is_published })
  }

  const toggleBlogPostFeatured = async (post: BlogPost) => {
    await updateBlogPost({ id: post.id, ...post, is_featured: !post.is_featured })
  }

const navItems = [
  { id: "dashboard", label: "Dashboard", group: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", group: "Overview", icon: Users },
  { id: "recipes", label: "Recipes", group: "Content", icon: UtensilsCrossed },
  { id: "menu", label: "Menu Items", group: "Content", icon: ShoppingCart },
  { id: "meal-plans", label: "Meal Plans", group: "Content", icon: CalendarDays },
  { id: "blog", label: "Blog Posts", group: "Content", icon: BookOpen },
  { id: "books", label: "Book Recommendations", group: "Content", icon: Library },
  { id: "factsheets", label: "Factsheets", group: "Content", icon: FileText },
  { id: "faq", label: "FAQ Management", group: "Content", icon: FileText, href: "/admin/faq" },
  { id: "grocery", label: "Grocery Lists", group: "Commerce", icon: Package },
  { id: "ordering_methods", label: "Ordering Methods", group: "Commerce", icon: ShoppingCart },
  { id: "ecommerce", label: "E-commerce Operations", group: "Commerce", icon: Package, href: "/admin/ecommerce" },
  { id: "settings", label: "App Settings", group: "System", icon: Settings },
]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Verifying admin access...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30">
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b px-4 py-3 flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="font-semibold text-lg">Admin</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
        fixed top-0 left-0 z-50 h-full w-72 bg-card border-r shadow-xl transform transition-transform duration-300 ease-out
        lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="p-6 border-b bg-gradient-to-r from-primary/10 to-primary/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <span className="font-bold text-lg">Admin Panel</span>
                <p className="text-xs text-muted-foreground">VitaVege Management</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <nav aria-label="Admin sections" className="flex max-h-[calc(100vh-13rem)] flex-col gap-1 overflow-y-auto p-4">
          {navItems.map((item, index) => {
            const startsGroup = index === 0 || navItems[index - 1].group !== item.group
            const isActive = activeTab === item.id || (item.href !== undefined && pathname === item.href)
            return (
              <Fragment key={item.id}>
                {startsGroup && (
                  <p className={`px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground ${index === 0 ? "pb-1" : "pt-5 pb-1"}`}>
                    {item.group}
                  </p>
                )}
                {item.href ? (
                  <a
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="font-medium">{item.label}</span>
                    <ExternalLink className="ml-auto h-3 w-3 opacity-60" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id)
                      setSidebarOpen(false)
                    }}
                    aria-current={activeTab === item.id ? "page" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors ${activeTab === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                )}
              </Fragment>
            )
          })}
        </nav>

        <div className="absolute bottom-6 left-4 right-4 space-y-2">
          <Button variant="outline" className="w-full bg-transparent" onClick={() => router.push("/")}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Site
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          <div className="hidden lg:flex items-center justify-between mb-8 pb-6 border-b">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{navItems.find((n) => n.id === activeTab)?.label}</h1>
              <p className="text-muted-foreground mt-1">Manage your application data</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-72 bg-muted/50"
                />
              </div>
              <Button onClick={loadAllData} variant="outline" size="icon" className="shrink-0 bg-transparent">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="lg:hidden mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-muted/50"
              />
            </div>
          </div>

          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {[
                  {
                    label: "Total Users",
                    value: stats.totalUsers,
                    sub: `${stats.activeAdmins} admins`,
                    icon: Users,
                    color: "text-primary",
                  },
                  { label: "Recipes", value: stats.totalRecipes, icon: UtensilsCrossed, color: "text-primary" },
                  { label: "Menu Items", value: stats.totalMenuItems, icon: ShoppingCart, color: "text-primary" },
                  { label: "Meal Plans", value: stats.totalMealPlans, icon: CalendarDays, color: "text-primary" },
                  { label: "Grocery Lists", value: stats.totalGroceryLists, icon: Package, color: "text-primary" },
                  { label: "Blog Posts", value: stats.totalBlogPosts, icon: BookOpen, color: "text-primary" },
                  { label: "Books", value: books.length, icon: Library, color: "text-primary" },
                  { label: "Factsheets", value: factsheets.length, icon: FileText, color: "text-primary" },
                ].map((stat) => (
                  <Card key={stat.label} className="overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                        <stat.icon className={`h-4 w-4 ${stat.color}`} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">{stat.value}</div>
                      {stat.sub && <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <CardTitle>Recent additions</CardTitle>
                    <CardDescription>Jump straight into the latest tools and content areas.</CardDescription>
                  </div>
                  <Badge variant="secondary" className="w-fit">6 admin areas</Badge>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {[
                      { label: "Grocery catalog", detail: "Manage products and availability", icon: ShoppingBag, action: () => setActiveTab("grocery") },
                      { label: "Nutrition scanner", detail: appSettings.nutrition_scanner_enabled ? "Feature is live" : "Feature is currently off", icon: ScanLine, action: () => setActiveTab("settings"), status: appSettings.nutrition_scanner_enabled ? "Live" : "Off" },
                      { label: "Ordering methods", detail: "Configure checkout options", icon: ShoppingCart, action: () => setActiveTab("ordering_methods") },
                      { label: "Books & factsheets", detail: `${books.length} books · ${factsheets.length} factsheets`, icon: Library, action: () => setActiveTab("books") },
                      { label: "FAQ management", detail: "Maintain customer help content", icon: FileText, action: () => router.push("/admin/faq") },
                      { label: "E-commerce operations", detail: "Orders, stock, stores and promos", icon: Package, action: () => router.push("/admin/ecommerce") },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.action}
                        className="group flex min-h-20 items-center gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <item.icon className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 font-medium text-foreground">
                            {item.label}
                            {item.status && <Badge variant={appSettings.nutrition_scanner_enabled ? "default" : "outline"}>{item.status}</Badge>}
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">{item.detail}</span>
                        </span>
                        <ExternalLink className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      Recent Users
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {users.slice(0, 5).map((user) => (
                        <div
                          key={user.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary">
                                {(user.display_name || user.username)?.[0]?.toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{user.display_name || user.username}</p>
                              <p className="text-sm text-muted-foreground">@{user.username}</p>
                            </div>
                          </div>
                          {user.is_admin && (
                            <Badge variant="secondary" className="bg-amber-500/10 text-amber-600">
                              <ShieldCheck className="h-3 w-3 mr-1" />
                              Admin
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UtensilsCrossed className="h-5 w-5 text-primary" />
                      Recent Recipes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {recipes.slice(0, 5).map((recipe) => (
                        <div
                          key={recipe.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            {recipe.image_url ? (
                              <img
                                src={recipe.image_url || "/placeholder.svg"}
                                alt={recipe.name}
                                className="h-10 w-10 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <UtensilsCrossed className="h-5 w-5 text-green-600" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{recipe.name}</p>
                              <p className="text-sm text-muted-foreground capitalize">{recipe.category}</p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {recipe.is_vegan && (
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                Vegan
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>View and manage registered users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-xs font-medium text-primary">
                                  {(user.display_name || user.username)?.[0]?.toUpperCase()}
                                </span>
                              </div>
                              <span className="font-medium">{user.display_name || user.username}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">@{user.username}</TableCell>
                          <TableCell>
                            {user.is_admin ? (
                              <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20">
                                <ShieldCheck className="h-3 w-3 mr-1" />
                                Admin
                              </Badge>
                            ) : (
                              <Badge variant="outline">User</Badge>
                            )}
                          </TableCell>
                          <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleAdminStatus(user.id, user.is_admin)}
                              >
                                {user.is_admin ? "Remove Admin" : "Add Admin"}
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete User</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure? This will permanently delete this user and all their data.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteUser(user.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "recipes" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recipe Management</CardTitle>
                  <CardDescription>Add, edit, and manage recipes</CardDescription>
                </div>
                <Dialog open={isAddRecipeDialogOpen} onOpenChange={setIsAddRecipeDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Recipe
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Recipe</DialogTitle>
                      <DialogDescription>Create a new recipe with all the details</DialogDescription>
                    </DialogHeader>
                    <RecipeForm
                      onSuccess={() => {
                        setIsAddRecipeDialogOpen(false)
                        loadAllData()
                        toast({ title: "Success", description: "Recipe created successfully" })
                      }}
                      supabase={supabase}
                    />
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Recipe</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Diet</TableHead>
                        <TableHead>Calories</TableHead>
                        <TableHead>Links</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRecipes.map((recipe) => (
                        <TableRow key={recipe.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {recipe.image_url ? (
                                <img
                                  src={recipe.image_url || "/placeholder.svg"}
                                  alt={recipe.name}
                                  className="h-10 w-10 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                                  <UtensilsCrossed className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                              <span className="font-medium">{recipe.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize">{recipe.category}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {recipe.is_vegan && (
                                <Badge variant="outline" className="text-xs">
                                  Vegan
                                </Badge>
                              )}
                              {recipe.is_vegetarian && !recipe.is_vegan && (
                                <Badge variant="outline" className="text-xs">
                                  Vegetarian
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{recipe.calories || "-"}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {recipe.recipe_url && (
                                <a href={recipe.recipe_url} target="_blank" rel="noopener noreferrer">
                                  <Badge variant="outline" className="cursor-pointer hover:bg-muted text-xs">
                                    <Link className="h-3 w-3 mr-1" />
                                    Recipe
                                  </Badge>
                                </a>
                              )}
                              {recipe.order_url && (
                                <a href={recipe.order_url} target="_blank" rel="noopener noreferrer">
                                  <Badge variant="outline" className="cursor-pointer hover:bg-muted text-xs">
                                    <ShoppingCart className="h-3 w-3 mr-1" />
                                    Order
                                  </Badge>
                                </a>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Dialog open={isEditRecipeDialogOpen === recipe.id} onOpenChange={(open) => setIsEditRecipeDialogOpen(open ? recipe.id : null)}>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Edit Recipe</DialogTitle>
                                    <DialogDescription>Update recipe details</DialogDescription>
                                  </DialogHeader>
                                  <RecipeForm
                                    recipe={recipe}
                                    onSuccess={() => {
                                      setIsEditRecipeDialogOpen(null)
                                      loadAllData()
                                      toast({ title: "Success", description: "Recipe updated successfully" })
                                    }}
                                    supabase={supabase}
                                  />
                                </DialogContent>
                              </Dialog>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Recipe</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure? This will permanently delete this recipe.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteRecipe(recipe.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "menu" && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Menu Items</CardTitle>
                  <CardDescription>Manage your restaurant menu</CardDescription>
                </div>
                <Dialog open={isAddMenuItemDialogOpen} onOpenChange={setIsAddMenuItemDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add Menu Item</DialogTitle>
                      <DialogDescription>Create a new menu item</DialogDescription>
                    </DialogHeader>
                    <MenuItemForm
                      onSuccess={() => {
                        setIsAddMenuItemDialogOpen(false)
                        loadAllData()
                        toast({ title: "Success", description: "Menu item created successfully" })
                      }}
                      supabase={supabase}
                    />
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Order Link</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMenuItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {item.image ? (
                                <img
                                  src={item.image || "/placeholder.svg"}
                                  alt={item.name}
                                  className="h-10 w-10 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                                  <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                              <span className="font-medium">{item.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>{item.category}</TableCell>
                          <TableCell>{item.price}</TableCell>
                          <TableCell>
                            <Badge variant={item.in_stock ? "default" : "secondary"}>
                              {item.in_stock ? "In Stock" : "Out of Stock"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {item.order_link ? (
                              <a href={item.order_link} target="_blank" rel="noopener noreferrer">
                                <Badge variant="outline" className="cursor-pointer hover:bg-muted">
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  Link
                                </Badge>
                              </a>
                            ) : (
                              <span className="text-muted-foreground text-sm">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleMenuItemStock(item.id, item.in_stock)}
                              >
                                {item.in_stock ? "Mark OOS" : "Mark In Stock"}
                              </Button>
                              <Dialog open={isEditMenuItemDialogOpen === item.id} onOpenChange={(open) => setIsEditMenuItemDialogOpen(open ? item.id : null)}>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Edit Menu Item</DialogTitle>
                                    <DialogDescription>Update menu item details</DialogDescription>
                                  </DialogHeader>
                                  <MenuItemForm
                                    item={item}
                                    onSuccess={() => {
                                      setIsEditMenuItemDialogOpen(null)
                                      loadAllData()
                                      toast({ title: "Success", description: "Menu item updated successfully" })
                                    }}
                                    supabase={supabase}
                                  />
                                </DialogContent>
                              </Dialog>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Menu Item</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure? This will permanently delete this menu item.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteMenuItem(item.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "meal-plans" && (
            <Card>
              <CardHeader>
                <CardTitle>Meal Plans</CardTitle>
                <CardDescription>View and manage saved meal plans</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Plan Name</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>User ID</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mealPlans.map((plan) => (
                        <TableRow key={plan.id}>
                          <TableCell className="font-medium">{plan.plan_name || "Unnamed Plan"}</TableCell>
                          <TableCell>{plan.days_count} days</TableCell>
                          <TableCell className="font-mono text-xs">{plan.user_id?.slice(0, 8)}...</TableCell>
                          <TableCell>{new Date(plan.created_at).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Meal Plan</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure? This will permanently delete this meal plan.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteMealPlan(plan.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "grocery" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Grocery Lists
                  </CardTitle>
                  <CardDescription>
                    View and manage saved grocery lists with order links for individual items
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>List Name</TableHead>
                          <TableHead>Items</TableHead>
                          <TableHead>Bulk Order Link</TableHead>
                          <TableHead>User</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGroceryLists.map((list) => (
                          <TableRow key={list.id}>
                            <TableCell className="font-medium">{list.name}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{list.items?.length || 0} items</Badge>
                            </TableCell>
                            <TableCell>
                              <GroceryLinkEditor
                                listId={list.id}
                                currentUrl={list.bulk_order_url || ""}
                                onUpdate={updateGroceryListLink}
                              />
                            </TableCell>
                            <TableCell className="font-mono text-xs">{list.user_id?.slice(0, 8)}...</TableCell>
                            <TableCell>{new Date(list.created_at).toLocaleDateString()}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setViewingGroceryList(list)}
                                  title="View Items"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="text-destructive hover:text-destructive"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Grocery List</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure? This will permanently delete this grocery list.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => deleteGroceryList(list.id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Grocery List Items Dialog */}
              <Dialog open={!!viewingGroceryList} onOpenChange={(open) => !open && setViewingGroceryList(null)}>
                <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      {viewingGroceryList?.name}
                    </DialogTitle>
                    <DialogDescription>Manage individual item order links for this grocery list</DialogDescription>
                  </DialogHeader>

                  {viewingGroceryList && (
                    <div className="space-y-4">
                      {/* Bulk Update Section */}
                      <Card className="bg-muted/50">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm">Bulk Update All Item Links</CardTitle>
                          <CardDescription className="text-xs">
                            Set a base URL to automatically generate order links for all items
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <BulkLinkUpdater
                            listId={viewingGroceryList.id}
                            currentBaseUrl={viewingGroceryList.bulk_order_url || ""}
                            onUpdate={updateAllGroceryItemLinks}
                          />
                        </CardContent>
                      </Card>

                      {/* Items Table */}
                      <div className="border rounded-lg">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Item</TableHead>
                              <TableHead>Quantity</TableHead>
                              <TableHead>Category</TableHead>
                              <TableHead>Source</TableHead>
                              <TableHead>Order Link</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {viewingGroceryList.items?.map((item) => (
                              <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="text-xs">
                                    {item.category}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {item.source === "meal-plan" ? (
                                    <Badge variant="secondary" className="text-xs">
                                      Meal Plan
                                    </Badge>
                                  ) : item.source === "recipe" ? (
                                    <Badge variant="secondary" className="text-xs">
                                      Recipe
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-xs">
                                      Manual
                                    </Badge>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {editingGroceryItem?.itemId === item.id ? (
                                    <div className="flex items-center gap-2">
                                      <Input
                                        value={editingGroceryItem.orderUrl}
                                        onChange={(e) =>
                                          setEditingGroceryItem({
                                            ...editingGroceryItem,
                                            orderUrl: e.target.value,
                                          })
                                        }
                                        placeholder="https://..."
                                        className="h-8 text-xs w-40"
                                      />
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 px-2"
                                        onClick={() =>
                                          updateGroceryItemOrderUrl(
                                            viewingGroceryList.id,
                                            item.id,
                                            editingGroceryItem.orderUrl,
                                          )
                                        }
                                      >
                                        <Check className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 px-2"
                                        onClick={() => setEditingGroceryItem(null)}
                                      >
                                        <X className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ) : item.order_url ? (
                                    <div className="flex items-center gap-2">
                                      <a href={item.order_url} target="_blank" rel="noopener noreferrer">
                                        <Badge variant="outline" className="cursor-pointer hover:bg-muted text-xs">
                                          <ExternalLink className="h-3 w-3 mr-1" />
                                          Link
                                        </Badge>
                                      </a>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-6 w-6 p-0"
                                        onClick={() =>
                                          setEditingGroceryItem({
                                            listId: viewingGroceryList.id,
                                            itemId: item.id,
                                            orderUrl: item.order_url || "",
                                          })
                                        }
                                      >
                                        <Pencil className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 text-xs"
                                      onClick={() =>
                                        setEditingGroceryItem({
                                          listId: viewingGroceryList.id,
                                          itemId: item.id,
                                          orderUrl: "",
                                        })
                                      }
                                    >
                                      <Plus className="h-3 w-3 mr-1" />
                                      Add Link
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t">
                        <p className="text-sm text-muted-foreground">
                          {viewingGroceryList.items?.filter((i) => i.order_url).length || 0} of{" "}
                          {viewingGroceryList.items?.length || 0} items have order links
                        </p>
                        <Button variant="outline" onClick={() => setViewingGroceryList(null)}>
                          Close
                        </Button>
                      </div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingBag className="h-5 w-5" />
                    Grocery Store Catalog
                  </CardTitle>
                  <CardDescription>
                    Add and maintain products shown in the customer grocery store. Stock and availability updates apply immediately.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <InventoryManagement storeType="grocery" />
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "blog" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Blog Posts</h2>
                  <p className="text-sm text-muted-foreground">Manage health blog articles for the Learn page</p>
                </div>
                <Dialog open={isAddBlogPostDialogOpen} onOpenChange={setIsAddBlogPostDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Blog Post
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Blog Post</DialogTitle>
                      <DialogDescription>Create a new health blog article with an external link</DialogDescription>
                    </DialogHeader>
                    <BlogPostForm onSubmit={createBlogPost} />
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Article</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Featured</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBlogPosts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No blog posts found. Add your first blog post to get started.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredBlogPosts.map((post) => (
                        <TableRow key={post.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {post.image_url ? (
                                <img
                                  src={post.image_url}
                                  alt={post.title}
                                  className="w-12 h-12 rounded-lg object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/diverse-food-spread.png"
                                  }}
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                                  <BookOpen className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium line-clamp-1">{post.title}</p>
                                {post.author && (
                                  <p className="text-xs text-muted-foreground">By {post.author}</p>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{post.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={post.is_published ? "default" : "secondary"}
                              className="cursor-pointer"
                              onClick={() => toggleBlogPostPublished(post)}
                            >
                              {post.is_published ? "Published" : "Draft"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={post.is_featured}
                              onCheckedChange={() => toggleBlogPostFeatured(post)}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-2">
                              <a
                                href={post.external_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 hover:bg-muted rounded-md transition-colors"
                              >
                                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                              </a>
                              <Dialog
                                open={isEditBlogPostDialogOpen === post.id}
                                onOpenChange={(open) => setIsEditBlogPostDialogOpen(open ? post.id : null)}
                              >
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Edit Blog Post</DialogTitle>
                                    <DialogDescription>Update the blog post details</DialogDescription>
                                  </DialogHeader>
                                  <BlogPostForm post={post} onSubmit={updateBlogPost} />
                                </DialogContent>
                              </Dialog>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Blog Post</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete &quot;{post.title}&quot;? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteBlogPost(post.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Card>
            </div>
          )}

          {activeTab === "books" && (
            <BooksAdmin
              books={books}
              searchQuery={searchQuery}
              onRefresh={loadAllData}
              toast={toast}
            />
          )}

          {activeTab === "factsheets" && (
            <FactsheetsAdmin
              factsheets={factsheets}
              searchQuery={searchQuery}
              onRefresh={loadAllData}
              toast={toast}
            />
          )}

          {activeTab === "ordering_methods" && (
            <OrderingMethodsAdmin
              methods={orderingMethods}
              onRefresh={loadAllData}
              toast={toast}
            />
          )}

          {activeTab === "settings" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Feature Settings
                  </CardTitle>
                  <CardDescription>
                    Enable or disable app features. Disabled features will show a "Coming Soon" message to users.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Grocery Store Setting */}
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30">
                        <ShoppingBag className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">Grocery Store</h3>
                        <p className="text-sm text-muted-foreground">
                          Allow users to access the grocery store feature
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={appSettings.grocery_store_enabled ? "default" : "secondary"}>
                        {appSettings.grocery_store_enabled ? "Active" : "Coming Soon"}
                      </Badge>
                      <Switch
                        checked={appSettings.grocery_store_enabled}
                        onCheckedChange={(checked) => {
                          const newSettings = { ...appSettings, grocery_store_enabled: checked }
                          setAppSettings(newSettings)
                          saveAppSettings(newSettings)
                        }}
                        disabled={savingSettings}
                      />
                    </div>
                  </div>

                  {/* Nutrition Scanner Setting */}
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30">
                        <ScanLine className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">Nutrition Scanner</h3>
                        <p className="text-sm text-muted-foreground">
                          Allow users to scan and analyze nutrition labels
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={appSettings.nutrition_scanner_enabled ? "default" : "secondary"}>
                        {appSettings.nutrition_scanner_enabled ? "Active" : "Coming Soon"}
                      </Badge>
                      <Switch
                        checked={appSettings.nutrition_scanner_enabled}
                        onCheckedChange={(checked) => {
                          const newSettings = { ...appSettings, nutrition_scanner_enabled: checked }
                          setAppSettings(newSettings)
                          saveAppSettings(newSettings)
                        }}
                        disabled={savingSettings}
                      />
                    </div>
                  </div>

                  {savingSettings && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving settings...
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Feature Status Summary</CardTitle>
                  <CardDescription>
                    Overview of all feature flags and their current status
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Feature</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Updated</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Grocery Store</TableCell>
                        <TableCell>
                          <Badge variant={appSettings.grocery_store_enabled ? "default" : "secondary"}>
                            {appSettings.grocery_store_enabled ? "Enabled" : "Disabled"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {appSettings.updated_at
                            ? new Date(appSettings.updated_at).toLocaleDateString()
                            : "Never"}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Nutrition Scanner</TableCell>
                        <TableCell>
                          <Badge variant={appSettings.nutrition_scanner_enabled ? "default" : "secondary"}>
                            {appSettings.nutrition_scanner_enabled ? "Enabled" : "Disabled"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {appSettings.updated_at
                            ? new Date(appSettings.updated_at).toLocaleDateString()
                            : "Never"}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function BulkLinkUpdater({
  listId,
  currentBaseUrl,
  onUpdate,
}: {
  listId: string
  currentBaseUrl: string
  onUpdate: (listId: string, baseUrl: string) => void
}) {
  const [baseUrl, setBaseUrl] = useState(currentBaseUrl)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleUpdate = async () => {
    setIsUpdating(true)
    await onUpdate(listId, baseUrl)
    setIsUpdating(false)
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        value={baseUrl}
        onChange={(e) => setBaseUrl(e.target.value)}
        placeholder="https://store.com/product/"
        className="flex-1 h-9 text-sm"
      />
      <Button size="sm" onClick={handleUpdate} disabled={isUpdating || baseUrl === currentBaseUrl}>
        {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply to All"}
      </Button>
    </div>
  )
}

function GroceryLinkEditor({
  listId,
  currentUrl,
  onUpdate,
}: {
  listId: string
  currentUrl: string
  onUpdate: (id: string, url: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [url, setUrl] = useState(currentUrl)

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter order URL"
          className="h-8 text-xs w-40"
        />
        <Button
          size="sm"
          variant="ghost"
          className="h-8 px-2"
          onClick={() => {
            onUpdate(listId, url)
            setIsEditing(false)
          }}
        >
          Save
        </Button>
        <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => setIsEditing(false)}>
          <X className="h-3 w-3" />
        </Button>
      </div>
    )
  }

  return currentUrl ? (
    <div className="flex items-center gap-2">
      <a href={currentUrl} target="_blank" rel="noopener noreferrer">
        <Badge variant="outline" className="cursor-pointer hover:bg-muted">
          <ExternalLink className="h-3 w-3 mr-1" />
          Link
        </Badge>
      </a>
      <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setIsEditing(true)}>
        <Pencil className="h-3 w-3" />
      </Button>
    </div>
  ) : (
    <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => setIsEditing(true)}>
      <Plus className="h-3 w-3 mr-1" />
      Add Link
    </Button>
  )
}

function RecipeForm({
  recipe,
  onSuccess,
  supabase,
}: {
  recipe?: Recipe
  onSuccess: () => void
  supabase: any
}) {
  const [loading, setLoading] = useState(false)
  const [activeFormTab, setActiveFormTab] = useState("basic")
  const [customCategory, setCustomCategory] = useState("")
  const [newHealthTag, setNewHealthTag] = useState("")
  const [newIngredient, setNewIngredient] = useState({ name: "", quantity: "", unit: "" })
  const [newCustomAllergen, setNewCustomAllergen] = useState("")
  const [newInstruction, setNewInstruction] = useState("")
  const [newCustomNutrient, setNewCustomNutrient] = useState({ name: "", value: "", unit: "mg" })
  const [formData, setFormData] = useState({
    name: recipe?.name || "",
    category: recipe?.category || "breakfast",
    categories: (recipe as any)?.categories || (recipe?.category ? [recipe.category] : []),
    description: recipe?.description || "",
    calories: recipe?.calories?.toString() || "",
    is_vegan: recipe?.is_vegan || false,
    is_vegetarian: recipe?.is_vegetarian || false,
    vegetarian_type: recipe?.vegetarian_type || "",
    diet_type: (recipe as any)?.diet_type || "all",
    image_url: recipe?.image_url || "",
    serving_size: recipe?.serving_size || "",
    servings: recipe?.servings?.toString() || "",
    prep_time_minutes: recipe?.prep_time_minutes?.toString() || "",
    allergens: recipe?.allergens || [],
    ingredients: recipe?.ingredients || [],
    instructions: (recipe as any)?.instructions || [],
    custom_nutrients: (recipe as any)?.custom_nutrients || [],
    recipe_url: recipe?.recipe_url || "",
    order_url: recipe?.order_url || "",
    protein_g: recipe?.protein_g?.toString() || "",
    fat_g: recipe?.fat_g?.toString() || "",
    carbs_g: recipe?.carbs_g?.toString() || "",
    fiber_g: recipe?.fiber_g?.toString() || "",
    daily_dozen_categories: recipe?.daily_dozen_categories || [],
    health_tags: (recipe as any)?.health_tags || [],
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const data = {
      ...formData,
      category: formData.categories.length > 0 ? formData.categories[0] : formData.category,
      categories: formData.categories.length > 0 ? formData.categories : null,
      calories: formData.calories ? Number.parseInt(formData.calories) : null,
      servings: formData.servings ? Number.parseInt(formData.servings) : null,
      prep_time_minutes: formData.prep_time_minutes ? Number.parseInt(formData.prep_time_minutes) : null,
      protein_g: formData.protein_g ? Number.parseFloat(formData.protein_g) : null,
      fat_g: formData.fat_g ? Number.parseFloat(formData.fat_g) : null,
      carbs_g: formData.carbs_g ? Number.parseFloat(formData.carbs_g) : null,
      fiber_g: formData.fiber_g ? Number.parseFloat(formData.fiber_g) : null,
      diet_type: formData.diet_type || "all",
      instructions: formData.instructions && formData.instructions.length > 0 ? formData.instructions : null,
      custom_nutrients: formData.custom_nutrients && formData.custom_nutrients.length > 0 ? formData.custom_nutrients : null,
      health_tags: formData.health_tags && formData.health_tags.length > 0 ? formData.health_tags : null,
    }

    let error
    if (recipe) {
      const res = await supabase.from("recipes").update(data).eq("id", recipe.id)
      error = res.error
    } else {
      const res = await supabase.from("recipes").insert(data)
      error = res.error
    }

    setLoading(false)
    if (!error) onSuccess()
  }

  const addCustomCategory = () => {
    if (customCategory.trim()) {
      setFormData({ ...formData, category: customCategory.trim().toLowerCase() })
      setCustomCategory("")
    }
  }

  const addIngredient = () => {
    if (newIngredient.name.trim()) {
      const ingredient = {
        id: crypto.randomUUID(),
        name: newIngredient.name.trim(),
        quantity: newIngredient.quantity.trim() || "1",
        unit: newIngredient.unit.trim() || "",
      }
      setFormData({
        ...formData,
        ingredients: [...(formData.ingredients || []), ingredient],
      })
      setNewIngredient({ name: "", quantity: "", unit: "" })
    }
  }

  const removeIngredient = (id: string) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients?.filter((i: any) => i.id !== id) || [],
    })
  }

  const addCustomAllergen = () => {
    if (newCustomAllergen.trim()) {
      const normalizedAllergen = newCustomAllergen.trim()
      const current = formData.allergens || []
      // Check if already exists (case-insensitive)
      if (!current.some((a) => a.toLowerCase() === normalizedAllergen.toLowerCase())) {
        setFormData({ ...formData, allergens: [...current, normalizedAllergen] })
      }
      setNewCustomAllergen("")
    }
  }

  const removeAllergen = (allergen: string) => {
    setFormData({ ...formData, allergens: formData.allergens?.filter((a) => a !== allergen) || [] })
  }

  const isCustomAllergen = (allergen: string) => {
    return !ALLERGENS.some((a) => a.toLowerCase() === allergen.toLowerCase())
  }

  const customAllergensList = (formData.allergens || []).filter((a) => isCustomAllergen(a))

  const toggleAllergen = (allergen: string) => {
    const current = formData.allergens || []
    if (current.includes(allergen)) {
      setFormData({ ...formData, allergens: current.filter((a) => a !== allergen) })
    } else {
      setFormData({ ...formData, allergens: [...current, allergen] })
    }
  }

  const toggleDailyDozen = (tag: string) => {
    const current = formData.daily_dozen_categories || []
    if (current.includes(tag)) {
      setFormData({ ...formData, daily_dozen_categories: current.filter((t) => t !== tag) })
    } else {
      setFormData({ ...formData, daily_dozen_categories: [...current, tag] })
    }
  }

  const toggleHealthTag = (tag: string) => {
    const current = formData.health_tags || []
    if (current.includes(tag)) {
      setFormData({ ...formData, health_tags: current.filter((t: string) => t !== tag) })
    } else {
      setFormData({ ...formData, health_tags: [...current, tag] })
    }
  }

  const addCustomHealthTag = () => {
    if (newHealthTag.trim() && !formData.health_tags?.includes(newHealthTag.trim())) {
      setFormData({
        ...formData,
        health_tags: [...(formData.health_tags || []), newHealthTag.trim()],
      })
      setNewHealthTag("")
    }
  }

  const addInstruction = () => {
    if (newInstruction.trim()) {
      const nextStep = (formData.instructions?.length || 0) + 1
      setFormData({
        ...formData,
        instructions: [...(formData.instructions || []), { step: nextStep, text: newInstruction.trim() }],
      })
      setNewInstruction("")
    }
  }

  const removeInstruction = (step: number) => {
    const filtered = formData.instructions?.filter((i: any) => i.step !== step) || []
    // Renumber steps
    const renumbered = filtered.map((i: any, idx: number) => ({ ...i, step: idx + 1 }))
    setFormData({ ...formData, instructions: renumbered })
  }

  const moveInstruction = (step: number, direction: "up" | "down") => {
    const currentIndex = formData.instructions?.findIndex((i: any) => i.step === step)
    if (currentIndex === undefined || currentIndex === -1) return
    
    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1
    if (newIndex < 0 || newIndex >= (formData.instructions?.length || 0)) return
    
    const newInstructions = [...(formData.instructions || [])]
    const temp = newInstructions[currentIndex]
    newInstructions[currentIndex] = newInstructions[newIndex]
    newInstructions[newIndex] = temp
    
    // Renumber steps
    const renumbered = newInstructions.map((i: any, idx: number) => ({ ...i, step: idx + 1 }))
    setFormData({ ...formData, instructions: renumbered })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Tabs value={activeFormTab} onValueChange={setActiveFormTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
          <TabsTrigger value="instructions">Steps</TabsTrigger>
          <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
          <TabsTrigger value="media">Media</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4 mt-4">
          <div className="grid gap-4">
            <div>
              <Label htmlFor="name">Recipe Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="Enter recipe name"
              />
            </div>

            <div>
              <Label>Categories</Label>
              <p className="text-xs text-muted-foreground mb-2">Select one or more categories for this recipe</p>
              <div className="flex flex-wrap gap-2">
                {RECIPE_CATEGORIES.map((cat) => {
                  const isSelected = formData.categories?.includes(cat)
                  return (
                    <Button
                      key={cat}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const updated = isSelected
                          ? formData.categories.filter((c: string) => c !== cat)
                          : [...(formData.categories || []), cat]
                        setFormData({ ...formData, categories: updated, category: updated[0] || "breakfast" })
                      }}
                      className={
                        isSelected
                          ? "bg-green-600 hover:bg-green-700 text-white border-green-600 dark:bg-green-600 dark:hover:bg-green-700 dark:text-white dark:border-green-600"
                          : "bg-background hover:bg-muted text-foreground border-input"
                      }
                    >
                      {isSelected && <span className="mr-1">{'✓'}</span>}
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </Button>
                  )
                })}
              </div>
              <div className="flex gap-2 mt-3">
                <Input
                  placeholder="Add custom category..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="bg-transparent"
                  onClick={() => {
                    if (customCategory.trim()) {
                      const cat = customCategory.trim().toLowerCase()
                      if (!formData.categories?.includes(cat)) {
                        setFormData({
                          ...formData,
                          categories: [...(formData.categories || []), cat],
                          category: formData.categories?.length === 0 ? cat : formData.category,
                        })
                      }
                      setCustomCategory("")
                    }
                  }}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
              {formData.categories && formData.categories.length > 0 && (
                <p className="text-xs text-green-700 dark:text-green-400 mt-2">
                  {formData.categories.length} categor{formData.categories.length === 1 ? "y" : "ies"} selected
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                placeholder="Describe your recipe..."
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="prep_time_minutes">Prep Time (min)</Label>
                <Input
                  id="prep_time_minutes"
                  type="number"
                  value={formData.prep_time_minutes}
                  onChange={(e) => setFormData({ ...formData, prep_time_minutes: e.target.value })}
                  placeholder="30"
                />
              </div>
              <div>
                <Label htmlFor="servings">Servings</Label>
                <Input
                  id="servings"
                  type="number"
                  value={formData.servings}
                  onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
                  placeholder="4"
                />
              </div>
              <div>
                <Label htmlFor="serving_size">Serving Size</Label>
                <Input
                  id="serving_size"
                  value={formData.serving_size}
                  onChange={(e) => setFormData({ ...formData, serving_size: e.target.value })}
                  placeholder="1 cup"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <Label className="mb-3 block">Diet Type</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <Switch
                  checked={formData.is_vegan}
                  onCheckedChange={(v) =>
                    setFormData({ ...formData, is_vegan: v, is_vegetarian: v ? true : formData.is_vegetarian })
                  }
                />
                <div>
                  <Label className="cursor-pointer">Vegan</Label>
                  <p className="text-xs text-muted-foreground">No animal products</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 border rounded-lg">
                <Switch
                  checked={formData.is_vegetarian}
                  onCheckedChange={(v) => setFormData({ ...formData, is_vegetarian: v })}
                />
                <div>
                  <Label className="cursor-pointer">Vegetarian</Label>
                  <p className="text-xs text-muted-foreground">No meat</p>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Label htmlFor="diet_type">Diet Type</Label>
              <Select
                value={formData.diet_type || "all"}
                onValueChange={(v) => setFormData({ ...formData, diet_type: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select diet type" />
                </SelectTrigger>
                <SelectContent>
                  {DIET_TYPES.map((diet) => (
                    <SelectItem key={diet.value} value={diet.value}>
                      {diet.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                {"\"All\" encompasses all diet types. Choose a specific type to target a particular diet."}
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ingredients" className="space-y-4 mt-4">
          <div>
            <Label className="mb-3 block">Ingredients List</Label>
            <div className="grid grid-cols-12 gap-2 mb-3">
              <Input
                className="col-span-5"
                placeholder="Ingredient name *"
                value={newIngredient.name}
                onChange={(e) => setNewIngredient({ ...newIngredient, name: e.target.value })}
              />
              <Input
                className="col-span-3"
                placeholder="Quantity"
                value={newIngredient.quantity}
                onChange={(e) => setNewIngredient({ ...newIngredient, quantity: e.target.value })}
              />
              <Input
                className="col-span-3"
                placeholder="Unit (cup, g)"
                value={newIngredient.unit}
                onChange={(e) => setNewIngredient({ ...newIngredient, unit: e.target.value })}
              />
              <Button type="button" className="col-span-1" onClick={addIngredient} size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.ingredients && formData.ingredients.length > 0 ? (
              <div className="border rounded-lg divide-y max-h-64 overflow-y-auto">
                {formData.ingredients.map((ingredient: any, index: number) => (
                  <div key={ingredient.id || index} className="flex items-center justify-between p-3 hover:bg-muted/50">
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground text-sm w-6">{index + 1}.</span>
                      <span className="font-medium">{ingredient.name}</span>
                      <span className="text-muted-foreground text-sm">
                        {ingredient.quantity} {ingredient.unit}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive h-8 w-8"
                      onClick={() => removeIngredient(ingredient.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border rounded-lg p-8 text-center text-muted-foreground">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No ingredients added yet</p>
                <p className="text-sm">Add ingredients using the form above</p>
              </div>
            )}
          </div>

          <div className="border-t pt-4">
            <Label className="mb-3 block">Allergens</Label>
            <p className="text-xs text-muted-foreground mb-3">
              Select allergens present in this recipe or add custom ones
            </p>

            {/* Default allergens */}
            <div className="flex flex-wrap gap-2">
              {ALLERGENS.map((allergen) => (
                <Badge
                  key={allergen}
                  variant={formData.allergens?.includes(allergen) ? "destructive" : "outline"}
                  className="cursor-pointer transition-colors"
                  onClick={() => toggleAllergen(allergen)}
                >
                  {allergen}
                </Badge>
              ))}
            </div>

            {customAllergensList.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-muted-foreground mb-2">Custom allergens:</p>
                <div className="flex flex-wrap gap-2">
                  {customAllergensList.map((allergen) => (
                    <Badge key={allergen} variant="destructive" className="cursor-pointer flex items-center gap-1">
                      {allergen}
                      <X
                        className="h-3 w-3 hover:bg-red-700 rounded-full"
                        onClick={(e) => {
                          e.stopPropagation()
                          removeAllergen(allergen)
                        }}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2 mt-3">
              <Input
                placeholder="Add custom allergen (e.g., Celery, Lupin)"
                value={newCustomAllergen}
                onChange={(e) => setNewCustomAllergen(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addCustomAllergen()
                  }
                }}
                className="flex-1 text-sm"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCustomAllergen}
                disabled={!newCustomAllergen.trim()}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>

            {formData.allergens && formData.allergens.length > 0 && (
              <p className="text-sm text-muted-foreground mt-2">Selected: {formData.allergens.join(", ")}</p>
            )}
          </div>
</TabsContent>

        <TabsContent value="instructions" className="space-y-4 mt-4">
          <div>
            <Label className="mb-3 block">Recipe Instructions</Label>
            <p className="text-xs text-muted-foreground mb-3">
              Add step-by-step instructions for making this recipe
            </p>
            
            <div className="flex gap-2 mb-4">
              <Textarea
                placeholder="Enter instruction step..."
                value={newInstruction}
                onChange={(e) => setNewInstruction(e.target.value)}
                className="flex-1"
                rows={2}
              />
              <Button type="button" onClick={addInstruction} disabled={!newInstruction.trim()}>
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>

            {formData.instructions && formData.instructions.length > 0 ? (
              <div className="border rounded-lg divide-y max-h-96 overflow-y-auto">
                {formData.instructions
                  .sort((a: any, b: any) => a.step - b.step)
                  .map((instruction: any) => (
                    <div key={instruction.step} className="flex items-start gap-3 p-4 hover:bg-muted/50">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 flex items-center justify-center font-semibold text-sm">
                        {instruction.step}
                      </span>
                      <p className="flex-1 text-sm leading-relaxed pt-1">{instruction.text}</p>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => moveInstruction(instruction.step, "up")}
                          disabled={instruction.step === 1}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => moveInstruction(instruction.step, "down")}
                          disabled={instruction.step === formData.instructions?.length}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive h-8 w-8"
                          onClick={() => removeInstruction(instruction.step)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="border rounded-lg p-8 text-center text-muted-foreground">
                <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No instructions added yet</p>
                <p className="text-sm">Add step-by-step instructions using the form above</p>
              </div>
            )}
          </div>
        </TabsContent>
  
        <TabsContent value="nutrition" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="calories">Calories</Label>
              <Input
                id="calories"
                type="number"
                value={formData.calories}
                onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
                placeholder="250"
              />
            </div>
            <div>
              <Label htmlFor="protein">Protein (g)</Label>
              <Input
                id="protein"
                type="number"
                step="0.1"
                value={formData.protein_g}
                onChange={(e) => setFormData({ ...formData, protein_g: e.target.value })}
                placeholder="15"
              />
            </div>
            <div>
              <Label htmlFor="carbs">Carbs (g)</Label>
              <Input
                id="carbs"
                type="number"
                step="0.1"
                value={formData.carbs_g}
                onChange={(e) => setFormData({ ...formData, carbs_g: e.target.value })}
                placeholder="30"
              />
            </div>
            <div>
              <Label htmlFor="fat">Fat (g)</Label>
              <Input
                id="fat"
                type="number"
                step="0.1"
                value={formData.fat_g}
                onChange={(e) => setFormData({ ...formData, fat_g: e.target.value })}
                placeholder="8"
              />
            </div>
            <div>
              <Label htmlFor="fiber">Fiber (g)</Label>
              <Input
                id="fiber"
                type="number"
                step="0.1"
                value={formData.fiber_g}
                onChange={(e) => setFormData({ ...formData, fiber_g: e.target.value })}
                placeholder="5"
              />
            </div>
          </div>

          {(formData.calories || formData.protein_g || formData.carbs_g || formData.fat_g || formData.fiber_g) && (
            <div className="border rounded-lg p-4 bg-muted/30">
              <h4 className="font-medium mb-3">Nutrition Summary (per serving)</h4>
              <div className="grid grid-cols-5 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary">{formData.calories || 0}</p>
                  <p className="text-xs text-muted-foreground">Calories</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-500">{formData.protein_g || 0}g</p>
                  <p className="text-xs text-muted-foreground">Protein</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-amber-500">{formData.carbs_g || 0}g</p>
                  <p className="text-xs text-muted-foreground">Carbs</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-500">{formData.fat_g || 0}g</p>
                  <p className="text-xs text-muted-foreground">Fat</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-500">{formData.fiber_g || 0}g</p>
                  <p className="text-xs text-muted-foreground">Fiber</p>
                </div>
              </div>
            </div>
          )}

          {/* Custom Nutrients */}
          <div className="border-t pt-4">
            <Label className="mb-1 block">Custom Nutrients</Label>
            <p className="text-xs text-muted-foreground mb-3">
              Add additional nutrients not covered above (e.g. Vitamin C, Iron, Calcium, Omega-3)
            </p>
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <Input
                placeholder="Nutrient name"
                value={newCustomNutrient.name}
                onChange={(e) => setNewCustomNutrient({ ...newCustomNutrient, name: e.target.value })}
                className="flex-1"
              />
              <Input
                placeholder="Value"
                type="number"
                step="0.01"
                value={newCustomNutrient.value}
                onChange={(e) => setNewCustomNutrient({ ...newCustomNutrient, value: e.target.value })}
                className="w-24"
              />
              <Select
                value={newCustomNutrient.unit}
                onValueChange={(v) => setNewCustomNutrient({ ...newCustomNutrient, unit: v })}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mg">mg</SelectItem>
                  <SelectItem value="mcg">mcg</SelectItem>
                  <SelectItem value="g">g</SelectItem>
                  <SelectItem value="IU">IU</SelectItem>
                  <SelectItem value="%">% DV</SelectItem>
                  <SelectItem value="kcal">kcal</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="button"
                size="sm"
                disabled={!newCustomNutrient.name.trim() || !newCustomNutrient.value}
                onClick={() => {
                  if (newCustomNutrient.name.trim() && newCustomNutrient.value) {
                    setFormData({
                      ...formData,
                      custom_nutrients: [
                        ...(formData.custom_nutrients || []),
                        {
                          name: newCustomNutrient.name.trim(),
                          value: parseFloat(newCustomNutrient.value),
                          unit: newCustomNutrient.unit,
                        },
                      ],
                    })
                    setNewCustomNutrient({ name: "", value: "", unit: "mg" })
                  }
                }}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>

            {formData.custom_nutrients && formData.custom_nutrients.length > 0 ? (
              <div className="border rounded-lg divide-y">
                {formData.custom_nutrients.map((nutrient: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 hover:bg-muted/50">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xs font-semibold">
                        {nutrient.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="font-medium text-sm">{nutrient.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {nutrient.value} {nutrient.unit}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => {
                          setFormData({
                            ...formData,
                            custom_nutrients: formData.custom_nutrients.filter((_: any, i: number) => i !== idx),
                          })
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border rounded-lg p-6 text-center text-muted-foreground border-dashed">
                <p className="text-sm">No custom nutrients added</p>
                <p className="text-xs mt-1">Add vitamins, minerals, or other nutrient values</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="media" className="space-y-4 mt-4">
          <div className="space-y-4">
            <div>
              <Label htmlFor="image_url" className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Image URL
              </Label>
              <Input
                id="image_url"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://example.com/image.jpg"
              />
              {formData.image_url && (
                <div className="mt-2 relative w-32 h-32">
                  <img
                    src={formData.image_url || "/placeholder.svg"}
                    alt="Preview"
                    className="w-full h-full object-cover rounded-lg border"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src = "/handwritten-recipe.png"
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="recipe_url" className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                Recipe URL (external link to full recipe)
              </Label>
              <Input
                id="recipe_url"
                value={formData.recipe_url}
                onChange={(e) => setFormData({ ...formData, recipe_url: e.target.value })}
                placeholder="https://yoursite.com/recipes/my-recipe"
              />
            </div>

            <div>
              <Label htmlFor="order_url" className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                Order URL (link to purchase ingredients)
              </Label>
              <Input
                id="order_url"
                value={formData.order_url}
                onChange={(e) => setFormData({ ...formData, order_url: e.target.value })}
                placeholder="https://shop.com/ingredients-bundle"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tags" className="space-y-4 mt-4">
          {/* Daily Dozen Categories */}
          <div>
            <Label className="flex items-center gap-2 mb-3">
              <Scale className="h-4 w-4" />
              Daily Dozen Categories
            </Label>
            <p className="text-sm text-muted-foreground mb-3">
              Select which Daily Dozen food groups this recipe contributes to
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {DAILY_DOZEN_CATEGORIES.map((cat) => (
                <Badge
                  key={cat}
                  variant={formData.daily_dozen_categories?.includes(cat) ? "default" : "outline"}
                  className="cursor-pointer transition-colors"
                  onClick={() => toggleDailyDozen(cat)}
                >
                  {cat}
                </Badge>
              ))}
            </div>
            {formData.daily_dozen_categories && formData.daily_dozen_categories.length > 0 && (
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-xs text-muted-foreground mb-2">Selected Daily Dozen:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.daily_dozen_categories.map((tag) => (
                    <Badge key={tag} variant="secondary" className="pr-1">
                      {tag}
                      <button
                        type="button"
                        className="ml-1 hover:text-destructive"
                        onClick={() => toggleDailyDozen(tag)}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Health Tags (separate) */}
          <div className="border-t pt-4">
            <Label className="flex items-center gap-2 mb-3">
              <Tag className="h-4 w-4" />
              Health Tags
            </Label>
            <p className="text-sm text-muted-foreground mb-3">
              These tags are displayed on recipe cards to highlight key health benefits
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {HEALTH_TAGS.map((tag) => (
                <Badge
                  key={tag}
                  variant={formData.health_tags?.includes(tag) ? "default" : "outline"}
                  className={`cursor-pointer transition-colors ${
                    formData.health_tags?.includes(tag)
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : ""
                  }`}
                  onClick={() => toggleHealthTag(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Add custom health tag..."
                value={newHealthTag}
                onChange={(e) => setNewHealthTag(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addCustomHealthTag())}
              />
              <Button type="button" variant="outline" className="bg-transparent" onClick={addCustomHealthTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.health_tags && formData.health_tags.length > 0 && (
              <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg">
                <p className="text-xs text-muted-foreground mb-2">Selected Health Tags (shown on cards):</p>
                <div className="flex flex-wrap gap-2">
                  {formData.health_tags.map((tag: string) => (
                    <Badge key={tag} className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 pr-1">
                      {tag}
                      <button
                        type="button"
                        className="ml-1 hover:text-destructive"
                        onClick={() => toggleHealthTag(tag)}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <DialogFooter className="border-t pt-4">
        <Button type="submit" disabled={loading} className="w-full sm:w-auto">
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {recipe ? "Update Recipe" : "Create Recipe"}
        </Button>
      </DialogFooter>
    </form>
  )
}

function MenuItemForm({
  item,
  onSuccess,
  supabase,
}: {
  item?: MenuItem
  onSuccess: () => void
  supabase: any
}) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [customCategory, setCustomCategory] = useState("")
  const [newTag, setNewTag] = useState("")
  const [formData, setFormData] = useState({
    name: item?.name || "",
    category: item?.category || "Soups",
    price: item?.price || "",
    in_stock: item?.in_stock ?? true,
    image: item?.image || "",
    description: item?.description || "",
    serving_size: item?.serving_size || "",
    calories: item?.calories || "",
    tags: item?.tags || [],
    order_link: item?.order_link || "",
    order_type: (item as any)?.order_type || "internal",
    external_order_url: (item as any)?.external_order_url || "",
    whatsapp_number: (item as any)?.whatsapp_number || "",
    phone_number: (item as any)?.phone_number || "",
    has_variants: (item as any)?.has_variants || false,
    variants: (item as any)?.variants || [],
    base_price: (item as any)?.base_price || null,
  })
  
  // Variant management
  const [newVariant, setNewVariant] = useState({ type: "size", name: "", price: "" })

  // Reset form when item changes
  useEffect(() => {
    setFormData({
      name: item?.name || "",
      category: item?.category || "Soups",
      price: item?.price || "",
      in_stock: item?.in_stock ?? true,
      image: item?.image || "",
      description: item?.description || "",
      serving_size: item?.serving_size || "",
      calories: item?.calories || "",
      tags: item?.tags || [],
      order_link: item?.order_link || "",
      order_type: (item as any)?.order_type || "internal",
      external_order_url: (item as any)?.external_order_url || "",
      whatsapp_number: (item as any)?.whatsapp_number || "",
      phone_number: (item as any)?.phone_number || "",
      has_variants: (item as any)?.has_variants || false,
      variants: (item as any)?.variants || [],
      base_price: (item as any)?.base_price || null,
    })
    setNewVariant({ type: "size", name: "", price: "" })
    setCustomCategory("")
    setNewTag("")
  }, [item])
  
  const addVariant = () => {
    if (newVariant.name.trim() && newVariant.price) {
      const variant = {
        id: Date.now().toString(),
        type: newVariant.type,
        name: newVariant.name.trim(),
        price: parseFloat(newVariant.price) || 0
      }
      setFormData({ 
        ...formData, 
        variants: [...(formData.variants || []), variant],
        has_variants: true
      })
      setNewVariant({ type: "size", name: "", price: "" })
    }
  }
  
  const removeVariant = (id: string) => {
    const updatedVariants = formData.variants?.filter((v: any) => v.id !== id) || []
    setFormData({ 
      ...formData, 
      variants: updatedVariants,
      has_variants: updatedVariants.length > 0
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validate required fields
      if (!formData.name.trim()) {
        throw new Error("Item name is required")
      }
      if (!formData.category.trim()) {
        throw new Error("Category is required")
      }
      if (!formData.price) {
        throw new Error("Price is required")
      }

      // Only send valid database fields
      const dbData = {
        name: formData.name.trim(),
        category: formData.category.trim(),
        price: parseFloat(formData.price.toString()),
        in_stock: formData.in_stock,
        image: formData.image || null,
        description: formData.description || null,
        serving_size: formData.serving_size || null,
        calories: formData.calories || null,
        tags: formData.tags || [],
        order_link: formData.order_link || null,
        order_type: formData.order_type || "internal",
        external_order_url: formData.external_order_url || null,
        whatsapp_number: formData.whatsapp_number || null,
        phone_number: formData.phone_number || null,
        has_variants: formData.has_variants || false,
        variants: formData.variants && formData.variants.length > 0 ? formData.variants : null,
        base_price: formData.base_price ? parseFloat(formData.base_price.toString()) : null,
      }

      let result
      if (item) {
        result = await supabase
          .from("menu_items")
          .update(dbData)
          .eq("id", item.id)
          .select()
      } else {
        result = await supabase
          .from("menu_items")
          .insert(dbData)
          .select()
      }

      const { data, error } = result

      if (error) {
        console.error("[v0] Error saving menu item:", error)
        throw error
      }

      if (!data || data.length === 0) {
        throw new Error("Failed to save menu item: No data returned from server")
      }

      setLoading(false)
      toast({
        title: "Success",
        description: item ? "Menu item updated successfully" : "Menu item created successfully",
      })
      onSuccess()
    } catch (error: any) {
      setLoading(false)
      console.error("[v0] Menu item error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to save menu item",
        variant: "destructive",
      })
    }
  }

  const addCustomCategory = () => {
    if (customCategory.trim()) {
      setFormData({ ...formData, category: customCategory.trim() })
      setCustomCategory("")
    }
  }

  const addTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      setFormData({ ...formData, tags: [...(formData.tags || []), newTag.trim()] })
      setNewTag("")
    }
  }

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags?.filter((t) => t !== tag) || [] })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label htmlFor="name">Item Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Enter menu item name"
          />
        </div>

        <div>
          <Label htmlFor="category">Category</Label>
          <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {MENU_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2 mt-2">
            <Input
              placeholder="Custom category"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              className="text-sm"
            />
            <Button type="button" variant="outline" size="sm" onClick={addCustomCategory}>
              Add
            </Button>
          </div>
        </div>

        <div>
          <Label htmlFor="price">Price *</Label>
          <Input
            id="price"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            placeholder="₵100"
            required
          />
        </div>

        <div className="col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={2}
            placeholder="Describe this menu item..."
          />
        </div>

        <div>
          <Label htmlFor="serving_size" className="flex items-center gap-2">
            <Scale className="h-4 w-4" />
            Serving Size
          </Label>
          <Input
            id="serving_size"
            value={formData.serving_size}
            onChange={(e) => setFormData({ ...formData, serving_size: e.target.value })}
            placeholder="Large bowl, 500ml, etc."
          />
        </div>

        <div>
          <Label htmlFor="calories">Calories</Label>
          <Input
            id="calories"
            value={formData.calories}
            onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
            placeholder="350 cal"
          />
        </div>

        <div className="col-span-2">
          <Label htmlFor="image" className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Image URL
          </Label>
          <Input
            id="image"
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            placeholder="https://example.com/image.jpg"
          />
          {formData.image && (
            <div className="mt-2 relative w-24 h-24">
              <img
                src={formData.image || "/placeholder.svg"}
                alt="Preview"
                className="w-full h-full object-cover rounded-lg border"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).src = "/diverse-food-spread.png"
                }}
              />
            </div>
          )}
        </div>

        <div className="col-span-2">
          <Label className="flex items-center gap-2 mb-2">
            <ShoppingCart className="h-4 w-4" />
            Order Type
          </Label>
          <Select value={formData.order_type} onValueChange={(v) => setFormData({ ...formData, order_type: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select order type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="internal">Internal (Cart & Checkout)</SelectItem>
              <SelectItem value="external">External Link</SelectItem>
              <SelectItem value="whatsapp">WhatsApp Order</SelectItem>
              <SelectItem value="call">Call to Order</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-1">
            {formData.order_type === "internal" && "Orders go through the VitaVege cart and checkout system"}
            {formData.order_type === "external" && "Redirect to an external ordering platform"}
            {formData.order_type === "whatsapp" && "Open WhatsApp with a pre-filled message"}
            {formData.order_type === "call" && "Prompt customer to call the specified number"}
          </p>
        </div>

        {formData.order_type === "external" && (
          <div className="col-span-2">
            <Label htmlFor="external_order_url" className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4" />
              External Order URL
            </Label>
            <Input
              id="external_order_url"
              value={formData.external_order_url}
              onChange={(e) => setFormData({ ...formData, external_order_url: e.target.value })}
              placeholder="https://order.example.com/item-123"
            />
          </div>
        )}

        {formData.order_type === "whatsapp" && (
          <div className="col-span-2">
            <Label htmlFor="whatsapp_number" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              WhatsApp Number (with country code)
            </Label>
            <Input
              id="whatsapp_number"
              value={formData.whatsapp_number}
              onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
              placeholder="233241234567"
            />
            <p className="text-xs text-muted-foreground mt-1">Enter number without + or spaces (e.g., 233241234567)</p>
          </div>
        )}

        {formData.order_type === "call" && (
          <div className="col-span-2">
            <Label htmlFor="phone_number" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Phone Number
            </Label>
            <Input
              id="phone_number"
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
              placeholder="+233 24 123 4567"
            />
          </div>
        )}

        <div className="col-span-2">
          <Label htmlFor="order_link" className="flex items-center gap-2">
            <Link className="h-4 w-4" />
            View Details Link (Optional)
          </Label>
          <Input
            id="order_link"
            value={formData.order_link}
            onChange={(e) => setFormData({ ...formData, order_link: e.target.value })}
            placeholder="https://example.com/menu-item-details"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Add a link for customers to view more details about this item (e.g., recipe page, blog post, video)
          </p>
        </div>

        {/* Legacy order_link field - hidden but kept for backwards compatibility */}
        <input type="hidden" value={formData.order_link} />

        {/* Variants Section */}
        <div className="col-span-2 border-2 border-dashed border-green-200 rounded-lg p-4 bg-green-50/50">
          <Label className="flex items-center gap-2 mb-3 text-green-800 font-semibold">
            <Layers className="h-4 w-4" />
            Product Variants (Size, Protein Options, etc.)
          </Label>
          
          {/* Add Variant Form */}
          <div className="grid grid-cols-4 gap-2 mb-3">
            <Select value={newVariant.type} onValueChange={(v) => setNewVariant({ ...newVariant, type: v })}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="size">Size</SelectItem>
                <SelectItem value="animal_protein">Animal Protein</SelectItem>
                <SelectItem value="plant_protein">Plant Protein</SelectItem>
                <SelectItem value="add_on">Add-on</SelectItem>
                <SelectItem value="spice_level">Spice Level</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Variant name (e.g., Large, Chicken)"
              value={newVariant.name}
              onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })}
              className="bg-white"
            />
            <Input
              type="number"
              step="0.01"
              placeholder="Price (GHS)"
              value={newVariant.price}
              onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })}
              className="bg-white"
            />
            <Button type="button" variant="outline" onClick={addVariant} className="bg-white">
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
          
          {/* Existing Variants */}
          {formData.variants && formData.variants.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground mb-2">Current variants:</p>
              <div className="flex flex-wrap gap-2">
                {formData.variants.map((v: any) => (
                  <div
                    key={v.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-green-200 text-sm"
                  >
                    <span className="text-xs text-green-600 font-medium uppercase">{v.type.replace("_", " ")}</span>
                    <span className="font-medium">{v.name}</span>
                    <span className="text-green-700">GHS {v.price.toFixed(2)}</span>
                    <button
                      type="button"
                      onClick={() => removeVariant(v.id)}
                      className="text-red-500 hover:text-red-700 ml-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-2">
              No variants added. Add variants for different sizes or protein options with custom prices.
            </p>
          )}
        </div>

        <div className="col-span-2">
          <Label className="flex items-center gap-2 mb-2">
            <Tag className="h-4 w-4" />
            Tags
          </Label>
          <div className="flex gap-2 mb-2">
            <Input
              placeholder="Add tag (e.g., Spicy, Gluten-Free)"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
            />
            <Button type="button" variant="outline" onClick={addTag}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {formData.tags && formData.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="pr-1">
                  {tag}
                  <button type="button" className="ml-1 hover:text-destructive" onClick={() => removeTag(tag)}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-2 flex items-center gap-3 p-3 border rounded-lg">
          <Switch checked={formData.in_stock} onCheckedChange={(v) => setFormData({ ...formData, in_stock: v })} />
          <div>
            <Label className="cursor-pointer">In Stock</Label>
            <p className="text-xs text-muted-foreground">Item is available for order</p>
          </div>
        </div>
      </div>

      <DialogFooter className="border-t pt-4">
        <Button type="submit" disabled={loading} className="w-full sm:w-auto">
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {item ? "Update Item" : "Create Item"}
        </Button>
      </DialogFooter>
    </form>
  )
}

// Blog Post Form Component
function BlogPostForm({
  post,
  onSubmit,
}: {
  post?: BlogPost
  onSubmit: (data: Partial<BlogPost>) => Promise<void>
}) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    id: post?.id || "",
    title: post?.title || "",
    description: post?.description || "",
    category: post?.category || "General",
    image_url: post?.image_url || "",
    external_link: post?.external_link || "",
    is_featured: post?.is_featured || false,
    is_published: post?.is_published !== false,
    author: post?.author || "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit(formData)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Article title"
            required
          />
        </div>

        <div className="col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the article"
            rows={3}
          />
        </div>

        <div>
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(v) => setFormData({ ...formData, category: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {BLOG_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="author">Author</Label>
          <Input
            id="author"
            value={formData.author}
            onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            placeholder="Author name"
          />
        </div>

        <div className="col-span-2">
          <Label htmlFor="external_link" className="flex items-center gap-2">
            <ExternalLink className="h-4 w-4" />
            External Link *
          </Label>
          <Input
            id="external_link"
            value={formData.external_link}
            onChange={(e) => setFormData({ ...formData, external_link: e.target.value })}
            placeholder="https://example.com/article"
            type="url"
            required
          />
          <p className="text-xs text-muted-foreground mt-1">
            Link to the full article on an external site
          </p>
        </div>

        <div className="col-span-2">
          <Label htmlFor="image_url" className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Image URL
          </Label>
          <Input
            id="image_url"
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            placeholder="https://example.com/image.jpg"
          />
          {formData.image_url && (
            <div className="mt-2 relative w-32 h-20">
              <img
                src={formData.image_url}
                alt="Preview"
                className="w-full h-full object-cover rounded-lg border"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/diverse-food-spread.png"
                }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 p-3 border rounded-lg">
          <Switch
            checked={formData.is_published}
            onCheckedChange={(v) => setFormData({ ...formData, is_published: v })}
          />
          <div>
            <Label className="cursor-pointer">Published</Label>
            <p className="text-xs text-muted-foreground">Visible to users</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 border rounded-lg">
          <Switch
            checked={formData.is_featured}
            onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
          />
          <div>
            <Label className="cursor-pointer">Featured</Label>
            <p className="text-xs text-muted-foreground">Show prominently</p>
          </div>
        </div>
      </div>

      <DialogFooter className="border-t pt-4">
        <Button type="submit" disabled={loading} className="w-full sm:w-auto">
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {post ? "Update Post" : "Create Post"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export default function AdminPanel() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="mt-2 text-muted-foreground">Loading admin panel...</p>
          </div>
        </div>
      }
    >
      <AdminPanelContent />
    </Suspense>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Plus, Pencil, Trash2, Library, FileText, ExternalLink, Download, Search, Eye, EyeOff, Star, StarOff } from "lucide-react"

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
  "Nutrition",
  "Fitness",
  "Restorative Sleep",
  "Stress Management",
  "Social Connection",
  "Mental Health",
  "Avoidance of Risky Substances",
  "Uncategorized",
]

const FACTSHEET_CATEGORIES = [
  "Nutrition",
  "Fitness",
  "Restorative Sleep",
  "Stress Management",
  "Social Connection",
  "Mental Health",
  "Avoidance of Risky Substances",
  "Health Study",
  "Documentary",
  "Uncategorized",
]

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

interface BookFormData {
  title: string
  author: string
  description: string
  cover_image_url: string
  purchase_url: string
  preview_url: string
  health_goals: string[]
  body_organs: string[]
  category: string
  is_featured: boolean
  is_published: boolean
}

interface FactsheetFormData {
  title: string
  description: string
  thumbnail_url: string
  file_url: string
  external_link: string
  file_type: string
  health_goals: string[]
  body_organs: string[]
  category: string
  is_featured: boolean
  is_published: boolean
}

function BookForm({
  onSubmit,
  initialData,
  onCancel
}: {
  onSubmit: (data: BookFormData) => Promise<void>
  initialData?: Partial<BookFormData>
  onCancel?: () => void
}) {
  const [formData, setFormData] = useState<BookFormData>({
    title: initialData?.title || "",
    author: initialData?.author || "",
    description: initialData?.description || "",
    cover_image_url: initialData?.cover_image_url || "",
    purchase_url: initialData?.purchase_url || "",
    preview_url: initialData?.preview_url || "",
    health_goals: initialData?.health_goals || [],
    body_organs: initialData?.body_organs || [],
    category: initialData?.category || "General",
    is_featured: initialData?.is_featured || false,
    is_published: initialData?.is_published !== false,
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit(formData)
    } finally {
      setLoading(false)
    }
  }

  const toggleHealthGoal = (goalId: string) => {
    setFormData(prev => ({
      ...prev,
      health_goals: prev.health_goals.includes(goalId)
        ? prev.health_goals.filter(g => g !== goalId)
        : [...prev.health_goals, goalId]
    }))
  }

  const toggleBodyOrgan = (organId: string) => {
    setFormData(prev => ({
      ...prev,
      body_organs: prev.body_organs.includes(organId)
        ? prev.body_organs.filter(o => o !== organId)
        : [...prev.body_organs, organId]
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="author">Author</Label>
          <Input
            id="author"
            value={formData.author}
            onChange={(e) => setFormData({ ...formData, author: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BOOK_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cover_image_url">Cover Image URL</Label>
          <Input
            id="cover_image_url"
            value={formData.cover_image_url}
            onChange={(e) => setFormData({ ...formData, cover_image_url: e.target.value })}
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="purchase_url">Purchase URL</Label>
          <Input
            id="purchase_url"
            value={formData.purchase_url}
            onChange={(e) => setFormData({ ...formData, purchase_url: e.target.value })}
            placeholder="https://amazon.com/..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="preview_url">Preview URL</Label>
          <Input
            id="preview_url"
            value={formData.preview_url}
            onChange={(e) => setFormData({ ...formData, preview_url: e.target.value })}
            placeholder="https://books.google.com/..."
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Health Goals (select all that apply)</Label>
        <div className="flex flex-wrap gap-2">
          {HEALTH_GOALS_OPTIONS.map((goal) => (
            <Badge
              key={goal.id}
              variant={formData.health_goals.includes(goal.id) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleHealthGoal(goal.id)}
            >
              {goal.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Body Organs/Systems (select all that apply)</Label>
        <div className="flex flex-wrap gap-2">
          {BODY_ORGANS_OPTIONS.map((organ) => (
            <Badge
              key={organ.id}
              variant={formData.body_organs.includes(organ.id) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleBodyOrgan(organ.id)}
            >
              {organ.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border rounded-lg p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_featured}
                onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
              />
              <Label>Featured</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_published}
                onCheckedChange={(v) => setFormData({ ...formData, is_published: v })}
              />
              <Label>Published</Label>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading || !formData.title}>
          {loading ? "Saving..." : initialData ? "Update Book" : "Add Book"}
        </Button>
      </DialogFooter>
    </form>
  )
}

function FactsheetForm({
  onSubmit,
  initialData,
  onCancel
}: {
  onSubmit: (data: FactsheetFormData) => Promise<void>
  initialData?: Partial<FactsheetFormData>
  onCancel?: () => void
}) {
  const [formData, setFormData] = useState<FactsheetFormData>({
    title: initialData?.title || "",
    description: initialData?.description || "",
    thumbnail_url: initialData?.thumbnail_url || "",
    file_url: initialData?.file_url || "",
    external_link: initialData?.external_link || "",
    file_type: initialData?.file_type || "pdf",
    health_goals: initialData?.health_goals || [],
    body_organs: initialData?.body_organs || [],
    category: initialData?.category || "General",
    is_featured: initialData?.is_featured || false,
    is_published: initialData?.is_published !== false,
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit(formData)
    } finally {
      setLoading(false)
    }
  }

  const toggleHealthGoal = (goalId: string) => {
    setFormData(prev => ({
      ...prev,
      health_goals: prev.health_goals.includes(goalId)
        ? prev.health_goals.filter(g => g !== goalId)
        : [...prev.health_goals, goalId]
    }))
  }

  const toggleBodyOrgan = (organId: string) => {
    setFormData(prev => ({
      ...prev,
      body_organs: prev.body_organs.includes(organId)
        ? prev.body_organs.filter(o => o !== organId)
        : [...prev.body_organs, organId]
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FACTSHEET_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="file_type">File Type</Label>
          <Select value={formData.file_type} onValueChange={(v) => setFormData({ ...formData, file_type: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="image">Image</SelectItem>
              <SelectItem value="doc">Document</SelectItem>
              <SelectItem value="link">External Link</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="thumbnail_url">Thumbnail URL</Label>
        <Input
          id="thumbnail_url"
          value={formData.thumbnail_url}
          onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
          placeholder="https://..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="file_url">File Download URL</Label>
          <Input
            id="file_url"
            value={formData.file_url}
            onChange={(e) => setFormData({ ...formData, file_url: e.target.value })}
            placeholder="https://drive.google.com/..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="external_link">External Link (View Only)</Label>
          <Input
            id="external_link"
            value={formData.external_link}
            onChange={(e) => setFormData({ ...formData, external_link: e.target.value })}
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Health Goals (select all that apply)</Label>
        <div className="flex flex-wrap gap-2">
          {HEALTH_GOALS_OPTIONS.map((goal) => (
            <Badge
              key={goal.id}
              variant={formData.health_goals.includes(goal.id) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleHealthGoal(goal.id)}
            >
              {goal.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Body Organs/Systems (select all that apply)</Label>
        <div className="flex flex-wrap gap-2">
          {BODY_ORGANS_OPTIONS.map((organ) => (
            <Badge
              key={organ.id}
              variant={formData.body_organs.includes(organ.id) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleBodyOrgan(organ.id)}
            >
              {organ.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border rounded-lg p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_featured}
                onCheckedChange={(v) => setFormData({ ...formData, is_featured: v })}
              />
              <Label>Featured</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_published}
                onCheckedChange={(v) => setFormData({ ...formData, is_published: v })}
              />
              <Label>Published</Label>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading || !formData.title}>
          {loading ? "Saving..." : initialData ? "Update Factsheet" : "Add Factsheet"}
        </Button>
      </DialogFooter>
    </form>
  )
}

interface BooksAdminProps {
  books: BookRecommendation[]
  searchQuery: string
  onRefresh: () => Promise<void>
  toast: (opts: { title: string; description?: string; variant?: "default" | "destructive" }) => void
}

export function BooksAdmin({ books, searchQuery, onRefresh, toast }: BooksAdminProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingBook, setEditingBook] = useState<BookRecommendation | null>(null)

  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreate = async (data: BookFormData) => {
    const response = await fetch("/api/book-recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (response.ok) {
      toast({ title: "Success", description: "Book recommendation added" })
      setIsAddDialogOpen(false)
      await onRefresh()
    } else {
      toast({ title: "Error", description: "Failed to add book", variant: "destructive" })
    }
  }

  const handleUpdate = async (data: BookFormData) => {
    if (!editingBook) return

    const response = await fetch("/api/book-recommendations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, id: editingBook.id }),
    })

    if (response.ok) {
      toast({ title: "Success", description: "Book recommendation updated" })
      setEditingBook(null)
      await onRefresh()
    } else {
      toast({ title: "Error", description: "Failed to update book", variant: "destructive" })
    }
  }

  const handleDelete = async (id: string) => {
    const response = await fetch(`/api/book-recommendations?id=${id}`, {
      method: "DELETE",
    })

    if (response.ok) {
      toast({ title: "Success", description: "Book recommendation deleted" })
      await onRefresh()
    } else {
      toast({ title: "Error", description: "Failed to delete book", variant: "destructive" })
    }
  }

  const toggleFeatured = async (book: BookRecommendation) => {
    const response = await fetch("/api/book-recommendations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...book, is_featured: !book.is_featured }),
    })

    if (response.ok) {
      await onRefresh()
    }
  }

  const togglePublished = async (book: BookRecommendation) => {
    const response = await fetch("/api/book-recommendations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...book, is_published: !book.is_published }),
    })

    if (response.ok) {
      await onRefresh()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Book Recommendations</h2>
          <p className="text-sm text-muted-foreground">Manage book recommendations based on health goals</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Book
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Book Recommendation</DialogTitle>
              <DialogDescription>Add a health-related book recommendation</DialogDescription>
            </DialogHeader>
            <BookForm onSubmit={handleCreate} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Book</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Health Goals</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBooks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No books found. Add your first book recommendation.
                </TableCell>
              </TableRow>
            ) : (
              filteredBooks.map((book) => (
                <TableRow key={book.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {book.cover_image_url ? (
                        <img
                          src={book.cover_image_url}
                          alt={book.title}
                          className="w-10 h-14 rounded object-cover"
                        />
                      ) : (
                        <div className="w-10 h-14 rounded bg-muted flex items-center justify-center">
                          <Library className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{book.title}</p>
                        {book.author && (
                          <p className="text-xs text-muted-foreground">by {book.author}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{book.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {book.health_goals?.slice(0, 2).map((goal) => (
                        <Badge key={goal} variant="secondary" className="text-xs">
                          {goal.replace(/_/g, " ")}
                        </Badge>
                      ))}
                      {book.health_goals?.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{book.health_goals.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => toggleFeatured(book)}
                      >
                        {book.is_featured ? (
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        ) : (
                          <StarOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => togglePublished(book)}
                      >
                        {book.is_published ? (
                          <Eye className="h-4 w-4 text-green-500" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {book.purchase_url && (
                        <a href={book.purchase_url} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                      <Dialog open={editingBook?.id === book.id} onOpenChange={(open) => !open && setEditingBook(null)}>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setEditingBook(book)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Edit Book Recommendation</DialogTitle>
                          </DialogHeader>
                          <BookForm
                            onSubmit={handleUpdate}
                            initialData={book}
                            onCancel={() => setEditingBook(null)}
                          />
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Book?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete &quot;{book.title}&quot;.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(book.id)} className="bg-destructive">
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
  )
}

interface FactsheetsAdminProps {
  factsheets: FactsheetRecommendation[]
  searchQuery: string
  onRefresh: () => Promise<void>
  toast: (opts: { title: string; description?: string; variant?: "default" | "destructive" }) => void
}

export function FactsheetsAdmin({ factsheets, searchQuery, onRefresh, toast }: FactsheetsAdminProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingFactsheet, setEditingFactsheet] = useState<FactsheetRecommendation | null>(null)

  const filteredFactsheets = factsheets.filter(
    (fs) =>
      fs.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fs.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreate = async (data: FactsheetFormData) => {
    const response = await fetch("/api/factsheet-recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (response.ok) {
      toast({ title: "Success", description: "Factsheet added" })
      setIsAddDialogOpen(false)
      await onRefresh()
    } else {
      toast({ title: "Error", description: "Failed to add factsheet", variant: "destructive" })
    }
  }

  const handleUpdate = async (data: FactsheetFormData) => {
    if (!editingFactsheet) return

    const response = await fetch("/api/factsheet-recommendations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, id: editingFactsheet.id }),
    })

    if (response.ok) {
      toast({ title: "Success", description: "Factsheet updated" })
      setEditingFactsheet(null)
      await onRefresh()
    } else {
      toast({ title: "Error", description: "Failed to update factsheet", variant: "destructive" })
    }
  }

  const handleDelete = async (id: string) => {
    const response = await fetch(`/api/factsheet-recommendations?id=${id}`, {
      method: "DELETE",
    })

    if (response.ok) {
      toast({ title: "Success", description: "Factsheet deleted" })
      await onRefresh()
    } else {
      toast({ title: "Error", description: "Failed to delete factsheet", variant: "destructive" })
    }
  }

  const toggleFeatured = async (fs: FactsheetRecommendation) => {
    const response = await fetch("/api/factsheet-recommendations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fs, is_featured: !fs.is_featured }),
    })

    if (response.ok) {
      await onRefresh()
    }
  }

  const togglePublished = async (fs: FactsheetRecommendation) => {
    const response = await fetch("/api/factsheet-recommendations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fs, is_published: !fs.is_published }),
    })

    if (response.ok) {
      await onRefresh()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Factsheet Recommendations</h2>
          <p className="text-sm text-muted-foreground">Manage downloadable factsheets and resources</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Factsheet
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Factsheet</DialogTitle>
              <DialogDescription>Add a downloadable health factsheet or resource</DialogDescription>
            </DialogHeader>
            <FactsheetForm onSubmit={handleCreate} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Factsheet</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Health Goals</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredFactsheets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No factsheets found. Add your first factsheet.
                </TableCell>
              </TableRow>
            ) : (
              filteredFactsheets.map((fs) => (
                <TableRow key={fs.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {fs.thumbnail_url ? (
                        <img
                          src={fs.thumbnail_url}
                          alt={fs.title}
                          className="w-10 h-10 rounded object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium">{fs.title}</p>
                        {fs.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1">{fs.description}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{fs.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{fs.file_type.toUpperCase()}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {fs.health_goals?.slice(0, 2).map((goal) => (
                        <Badge key={goal} variant="secondary" className="text-xs">
                          {goal.replace(/_/g, " ")}
                        </Badge>
                      ))}
                      {fs.health_goals?.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{fs.health_goals.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => toggleFeatured(fs)}
                      >
                        {fs.is_featured ? (
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        ) : (
                          <StarOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => togglePublished(fs)}
                      >
                        {fs.is_published ? (
                          <Eye className="h-4 w-4 text-green-500" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {fs.file_url && (
                        <a href={fs.file_url} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Download className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                      {fs.external_link && (
                        <a href={fs.external_link} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                      <Dialog open={editingFactsheet?.id === fs.id} onOpenChange={(open) => !open && setEditingFactsheet(null)}>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setEditingFactsheet(fs)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Edit Factsheet</DialogTitle>
                          </DialogHeader>
                          <FactsheetForm
                            onSubmit={handleUpdate}
                            initialData={fs}
                            onCancel={() => setEditingFactsheet(null)}
                          />
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Factsheet?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete &quot;{fs.title}&quot;.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(fs.id)} className="bg-destructive">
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
  )
}

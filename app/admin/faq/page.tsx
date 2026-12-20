"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { Eye, Trash2, Edit2, Plus } from "lucide-react"

const SECTIONS = [
  { id: "vitavege-kitchen", label: "Vitavege Kitchen" },
  { id: "meal-planner", label: "Meal Planner" },
  { id: "recipes", label: "Recipes" },
  { id: "learn", label: "Learn" },
  { id: "shop", label: "Shop" },
  { id: "account", label: "Account" },
  { id: "general", label: "General" },
]

interface FAQ {
  id: number
  section: string
  question: string
  answer: string
  is_published: boolean
  view_count: number
  helpful_count: number
  unhelpful_count: number
  display_order: number
}

export default function AdminFAQPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null)
  const [filterSection, setFilterSection] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    section: "vitavege-kitchen",
    question: "",
    answer: "",
    is_published: false,
    display_order: 0,
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchAllFAQs()
  }, [])

  async function fetchAllFAQs() {
    try {
      setIsLoading(true)
      const response = await fetch("/api/faqs?admin=true")
      const data = await response.json()
      setFaqs(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("[v0] Error fetching FAQs:", error)
      toast({ title: "Error", description: "Failed to fetch FAQs", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  function handleNewFAQ() {
    setEditingFaq(null)
    setFormData({
      section: "vitavege-kitchen",
      question: "",
      answer: "",
      is_published: false,
      display_order: 0,
    })
    setIsDialogOpen(true)
  }

  function handleEditFAQ(faq: FAQ) {
    setEditingFaq(faq)
    setFormData({
      section: faq.section,
      question: faq.question,
      answer: faq.answer,
      is_published: faq.is_published,
      display_order: faq.display_order,
    })
    setIsDialogOpen(true)
  }

  async function handleSave() {
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast({ title: "Error", description: "Question and answer are required", variant: "destructive" })
      return
    }

    setIsSaving(true)
    try {
      const url = editingFaq ? `/api/faqs/${editingFaq.id}` : "/api/faqs"
      const method = editingFaq ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: editingFaq ? "FAQ updated successfully" : "FAQ created successfully",
        })
        setIsDialogOpen(false)
        setEditingFaq(null)
        setFormData({
          section: "vitavege-kitchen",
          question: "",
          answer: "",
          is_published: false,
          display_order: 0,
        })
        await fetchAllFAQs()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to save FAQ",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error saving FAQ:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save FAQ",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return

    try {
      const response = await fetch(`/api/faqs/${id}`, { method: "DELETE" })

      if (response.ok) {
        toast({ title: "Success", description: "FAQ deleted successfully" })
        await fetchAllFAQs()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to delete FAQ",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error deleting FAQ:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete FAQ",
        variant: "destructive",
      })
    }
  }

  const filteredFaqs = filterSection ? faqs.filter((faq) => faq.section === filterSection) : faqs

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-green-900 dark:text-green-50">FAQ Management</h1>
        <p className="text-green-700 dark:text-green-200">Manage and publish frequently asked questions</p>
      </div>

      <div className="flex gap-4 items-end">
        <div className="flex-1">
          <Label htmlFor="section-filter" className="text-sm mb-2 block">
            Filter by Section
          </Label>
          <Select value={filterSection || "all"} onValueChange={(val) => setFilterSection(val === "all" ? null : val)}>
            <SelectTrigger id="section-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sections</SelectItem>
              {SECTIONS.map((section) => (
                <SelectItem key={section.id} value={section.id}>
                  {section.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleNewFAQ} className="gap-2">
          <Plus className="h-4 w-4" />
          New FAQ
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6 text-center text-green-600">Loading FAQs...</CardContent>
        </Card>
      ) : filteredFaqs.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-green-600">No FAQs found</CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => (
            <Card key={faq.id} className="overflow-hidden">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-green-900 dark:text-green-50">{faq.question}</h3>
                      <Badge variant={faq.is_published ? "default" : "secondary"}>
                        {faq.is_published ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{faq.answer.substring(0, 150)}...</p>
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>{SECTIONS.find((s) => s.id === faq.section)?.label}</span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {faq.view_count} views
                      </span>
                      <span>👍 {faq.helpful_count} | 👎 {faq.unhelpful_count}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditFAQ(faq)}
                      className="gap-1"
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(faq.id)}
                      className="gap-1"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingFaq ? "Edit FAQ" : "Create New FAQ"}</DialogTitle>
            <DialogDescription>
              {editingFaq ? "Update the FAQ details" : "Add a new frequently asked question"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="section">Section</Label>
              <Select value={formData.section} onValueChange={(val) => setFormData({ ...formData, section: val })}>
                <SelectTrigger id="section">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SECTIONS.map((section) => (
                    <SelectItem key={section.id} value={section.id}>
                      {section.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="question">Question</Label>
              <Input
                id="question"
                value={formData.question}
                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                placeholder="Enter the question"
              />
            </div>

            <div>
              <Label htmlFor="answer">Answer</Label>
              <Textarea
                id="answer"
                value={formData.answer}
                onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                placeholder="Enter the answer"
                rows={6}
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked as boolean })}
              />
              <Label htmlFor="published" className="cursor-pointer">
                Publish this FAQ
              </Label>
            </div>

            <div>
              <Label htmlFor="order">Display Order</Label>
              <Input
                id="order"
                type="number"
                value={formData.display_order}
                onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save FAQ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

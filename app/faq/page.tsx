"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { ChefHat, Utensils, BookOpen, GraduationCap, ShoppingBag, User, MessageCircle, Search, ThumbsUp, ThumbsDown } from "lucide-react"

const SECTIONS = [
  { id: "vitavege-kitchen", name: "Vitavege Kitchen", icon: ChefHat },
  { id: "meal-planner", name: "Meal Planner", icon: Utensils },
  { id: "recipes", name: "Recipes", icon: BookOpen },
  { id: "learn", name: "Learn", icon: GraduationCap },
  { id: "shop", name: "Shop", icon: ShoppingBag },
  { id: "account", name: "Account", icon: User },
  { id: "others", name: "Others", icon: MessageCircle },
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
  created_at: string
  updated_at: string
}

export default function FAQPage() {
  const [activeSection, setActiveSection] = useState("vitavege-kitchen")
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [filteredFaqs, setFilteredFaqs] = useState<FAQ[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [votedFaqs, setVotedFaqs] = useState<Set<number>>(new Set())

  useEffect(() => {
    fetchFAQs()
  }, [])

  async function fetchFAQs() {
    try {
      setIsLoading(true)
      const response = await fetch("/api/faqs")
      const data = await response.json()
      setFaqs(data || [])
      filterFAQs(data, activeSection, searchQuery)
    } catch (error) {
      console.error("[v0] Error fetching FAQs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  function filterFAQs(data: FAQ[], section: string, search: string) {
    let result = data

    if (section) {
      result = result.filter((faq) => faq.section === section)
    }

    if (search.trim()) {
      const query = search.toLowerCase()
      result = result.filter(
        (faq) =>
          faq.question.toLowerCase().includes(query) ||
          faq.answer.toLowerCase().includes(query)
      )
    }

    setFilteredFaqs(result)
  }

  function handleSectionChange(section: string) {
    setActiveSection(section)
    filterFAQs(faqs, section, searchQuery)
  }

  function handleSearchChange(query: string) {
    setSearchQuery(query)
    filterFAQs(faqs, activeSection, query)
  }

  async function handleVote(faqId: number, helpful: boolean) {
    if (votedFaqs.has(faqId)) return

    try {
      await fetch(`/api/faqs/${faqId}/engagement`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: helpful ? "helpful" : "unhelpful" }),
      })

      setVotedFaqs((prev) => new Set([...prev, faqId]))
      
      // Update local state
      setFaqs((prev) =>
        prev.map((faq) => {
          if (faq.id === faqId) {
            return {
              ...faq,
              helpful_count: helpful ? faq.helpful_count + 1 : faq.helpful_count,
              unhelpful_count: !helpful ? faq.unhelpful_count + 1 : faq.unhelpful_count,
            }
          }
          return faq
        })
      )
    } catch (error) {
      console.error("[v0] Error voting on FAQ:", error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white dark:from-green-950 dark:to-gray-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-green-900 dark:text-green-50 mb-2">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-green-700 dark:text-green-200">
            Find answers to common questions about our tools and services
          </p>
        </div>

        {/* Search */}
        <div className="mb-8 flex items-center gap-2">
          <Search className="h-5 w-5 text-green-600" />
          <Input
            placeholder="Search FAQs..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="flex-1"
          />
        </div>

        {/* Tabs for sections */}
        <Tabs value={activeSection} onValueChange={handleSectionChange} className="mb-8">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 h-auto gap-2 bg-transparent p-0">
            {SECTIONS.map(({ id, name, icon: Icon }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="flex flex-col items-center gap-2 px-3 py-2 data-[state=active]:bg-green-100 dark:data-[state=active]:bg-green-900"
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs sm:text-sm">{name}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {SECTIONS.map(({ id }) => (
            <TabsContent key={id} value={id} className="space-y-4">
              {isLoading ? (
                <Card>
                  <CardContent className="pt-6 text-center text-green-600">
                    Loading FAQs...
                  </CardContent>
                </Card>
              ) : filteredFaqs.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-green-600">
                    {searchQuery ? "No FAQs match your search." : "No FAQs available for this section yet."}
                  </CardContent>
                </Card>
              ) : (
                filteredFaqs.map((faq) => (
                  <Card key={faq.id} className="overflow-hidden">
                    <CardHeader>
                      <CardTitle className="text-lg">{faq.question}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-gray-700 dark:text-gray-300">{faq.answer}</p>
                      <div className="flex items-center gap-2 pt-2 border-t">
                        <span className="text-xs text-gray-500">Was this helpful?</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleVote(faq.id, true)}
                          disabled={votedFaqs.has(faq.id)}
                          className="gap-1"
                        >
                          <ThumbsUp className="h-4 w-4" />
                          {faq.helpful_count > 0 && <span className="text-xs">{faq.helpful_count}</span>}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleVote(faq.id, false)}
                          disabled={votedFaqs.has(faq.id)}
                          className="gap-1"
                        >
                          <ThumbsDown className="h-4 w-4" />
                          {faq.unhelpful_count > 0 && <span className="text-xs">{faq.unhelpful_count}</span>}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>

        {/* Contact support */}
        <Card className="mt-12 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
          <CardContent className="pt-6 text-center">
            <p className="text-green-900 dark:text-green-50 mb-4">
              Didn&apos;t find the answer you&apos;re looking for?
            </p>
            <Button asChild>
              <a href="https://wa.me/message/P3GFX6YLWHUCF1">Contact Support</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

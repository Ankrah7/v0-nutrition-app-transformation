"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"

interface DailyDozenItem {
  category: string
  servings: number
  servingSize: string
  examples: string
  completed: number
}

const dailyDozenData: DailyDozenItem[] = [
  {
    category: "Beans",
    servings: 3,
    servingSize: "½ cup cooked beans, ¼ cup hummus",
    examples: "black beans, chickpeas, lentils, tempeh",
    completed: 0,
  },
  {
    category: "Whole Grains",
    servings: 3,
    servingSize: "½ cup cooked grains/pasta, 1 tortilla, 3 cups popcorn",
    examples: "oats, quinoa, brown rice, whole-wheat pasta",
    completed: 0,
  },
  {
    category: "Cruciferous Vegetables",
    servings: 1,
    servingSize: "½ cup chopped, 1 tbsp horseradish",
    examples: "broccoli, kale, cabbage, brussels sprouts",
    completed: 0,
  },
  {
    category: "Greens",
    servings: 2,
    servingSize: "1 cup raw, ½ cup cooked",
    examples: "spinach, kale, arugula, collard greens",
    completed: 0,
  },
  {
    category: "Other Vegetables",
    servings: 2,
    servingSize: "½ cup raw or cooked",
    examples: "carrots, bell peppers, tomatoes, sweet potatoes",
    completed: 0,
  },
  {
    category: "Berries",
    servings: 1,
    servingSize: "½ cup fresh/frozen, ¼ cup dried",
    examples: "blueberries, strawberries, blackberries",
    completed: 0,
  },
  {
    category: "Other Fruits",
    servings: 3,
    servingSize: "1 medium fruit, 1 cup cut-up, ¼ cup dried",
    examples: "apples, bananas, oranges, avocado",
    completed: 0,
  },
  {
    category: "Flaxseed",
    servings: 1,
    servingSize: "1 tablespoon ground",
    examples: "ground flaxseed",
    completed: 0,
  },
  {
    category: "Nuts & Seeds",
    servings: 1,
    servingSize: "¼ cup nuts/seeds, 2 tbsp nut butter",
    examples: "almonds, walnuts, chia seeds, tahini",
    completed: 0,
  },
  {
    category: "Herbs & Spices",
    servings: 1,
    servingSize: "¼ tsp turmeric + other herbs/spices",
    examples: "turmeric, garlic, ginger, basil, oregano",
    completed: 0,
  },
  {
    category: "Beverages",
    servings: 5,
    servingSize: "12 ounces",
    examples: "water, green tea, hibiscus tea, white tea",
    completed: 0,
  },
  {
    category: "Exercise",
    servings: 1,
    servingSize: "90 min moderate or 40 min vigorous",
    examples: "walking, swimming, cycling, dancing",
    completed: 0,
  },
]

export default function DailyDozen() {
  const [items, setItems] = useState<DailyDozenItem[]>(dailyDozenData)

  const updateCompleted = (index: number, increment: boolean) => {
    const newItems = [...items]
    if (increment && newItems[index].completed < newItems[index].servings) {
      newItems[index].completed += 1
    } else if (!increment && newItems[index].completed > 0) {
      newItems[index].completed -= 1
    }
    setItems(newItems)
  }

  const totalServings = items.reduce((sum, item) => sum + item.servings, 0)
  const completedServings = items.reduce((sum, item) => sum + item.completed, 0)
  const progressPercentage = (completedServings / totalServings) * 100

  const resetDay = () => {
    const resetItems = items.map((item) => ({ ...item, completed: 0 }))
    setItems(resetItems)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" className="mb-4">
              ← Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-green-800 mb-2">Daily Dozen Checklist</h1>
          <p className="text-green-600">Dr. Greger's evidence-based daily nutrition checklist</p>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-green-800 flex justify-between items-center">
              Daily Progress
              <Button onClick={resetDay} variant="outline" size="sm">
                Reset Day
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>
                  Completed: {completedServings} / {totalServings} servings
                </span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <Progress value={progressPercentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Daily Dozen Items */}
        <div className="grid lg:grid-cols-2 gap-6">
          {items.map((item, index) => (
            <Card key={item.category} className="border-green-200">
              <CardHeader>
                <CardTitle className="text-lg text-green-800 flex justify-between items-center">
                  {item.category}
                  <span className="text-sm font-normal">
                    {item.completed} / {item.servings}
                  </span>
                </CardTitle>
                <CardDescription>{item.servingSize}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    <strong>Examples:</strong> {item.examples}
                  </p>

                  {/* Serving Checkboxes */}
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: item.servings }, (_, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${item.category}-${i}`}
                          checked={i < item.completed}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              updateCompleted(index, true)
                            } else {
                              updateCompleted(index, false)
                            }
                          }}
                        />
                        <label
                          htmlFor={`${item.category}-${i}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {i + 1}
                        </label>
                      </div>
                    ))}
                  </div>

                  {/* Quick Add/Remove Buttons */}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateCompleted(index, true)}
                      disabled={item.completed >= item.servings}
                      className="flex-1"
                    >
                      + Add Serving
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateCompleted(index, false)}
                      disabled={item.completed <= 0}
                      className="flex-1"
                    >
                      - Remove
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Supplements Note */}
        <Card className="mt-8 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">Important Supplements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-green-800">Required: Vitamin B12</h3>
                <p className="text-sm text-green-700">
                  At least 2,000 mcg cyanocobalamin once weekly (or 50 mcg daily). Those over 65 should take 1,000 mcg
                  daily.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-green-800">Consider: Vitamin D3, Omega-3, Iodine</h3>
                <p className="text-sm text-green-700">
                  Consult with a healthcare provider about additional supplements based on your needs.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

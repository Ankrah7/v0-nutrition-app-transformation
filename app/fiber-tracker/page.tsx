"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, ArrowRight } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"

interface FoodEntry {
  id: string
  food: string
  score: number
}

const fiberScores = {
  "Beans/Lentils (1/2 cup cooked)": 7,
  "Soy milk (1 cup) or Tofu (1/2 cup)": 1,
  "Vegetables (1 cup)": 3,
  "Lettuce (1 cup)": 1,
  "Medium fruit": 3,
  "Bran (1 cup cooked)": 8,
  "Oatmeal (1 cup cooked)": 4,
  "Whole grains (1 cup cooked)": 3,
  "Whole-wheat processed (1 serving)": 2,
  "Processed grains (1 serving)": 1,
  "Nuts/Seeds/Avocado (1 oz)": 2,
}

export default function FiberTracker() {
  const [entries, setEntries] = useState<FoodEntry[]>([])
  const [newFood, setNewFood] = useState("")
  const [newScore, setNewScore] = useState("")
  const [selectedFood, setSelectedFood] = useState<string | null>(null)

  const addEntry = () => {
    if (newFood && newScore) {
      const entry: FoodEntry = {
        id: Date.now().toString(),
        food: newFood,
        score: Number.parseInt(newScore),
      }
      setEntries([...entries, entry])
      setNewFood("")
      setNewScore("")
    }
  }

  const addSelectedFood = () => {
    if (selectedFood) {
      const entry: FoodEntry = {
        id: Date.now().toString(),
        food: selectedFood,
        score: fiberScores[selectedFood as keyof typeof fiberScores],
      }
      setEntries([...entries, entry])
      setSelectedFood(null)
    }
  }

  const removeEntry = (id: string) => {
    setEntries(entries.filter((entry) => entry.id !== id))
  }

  const totalScore = entries.reduce((sum, entry) => sum + entry.score, 0)

  const getScoreInterpretation = (score: number) => {
    if (score < 20) {
      return {
        level: "Needs Improvement",
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        message:
          "You need more fiber in your diet. Boosting fiber will help tame your appetite and cut your risk of many health problems.",
      }
    } else if (score < 40) {
      return {
        level: "Good Progress",
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
        message:
          "You are doing better than most people, but adding more fiber will make your food more satisfying and help cut calorie intake.",
      }
    } else {
      return {
        level: "Excellent!",
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        message:
          "Congratulations! You have plenty of healthful fiber in your diet. It tames your appetite and helps keep you healthy.",
      }
    }
  }

  const interpretation = getScoreInterpretation(totalScore)

  return (
    <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 min-h-screen">
      {/* Hero Section with Image */}
      <section className="relative py-12 sm:py-16">
        <div className="container-responsive">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-12">
            {/* Content */}
            <div className="text-center lg:text-left">
              <Link href="/">
                <Button variant="outline" className="mb-6 group">
                  <ArrowRight className="mr-2 h-4 w-4 rotate-180 transition-transform group-hover:-translate-x-1" />
                  Back to Home
                </Button>
              </Link>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-green-800 mb-4 leading-tight">
                Fiber <span className="gradient-text">Tracker</span>
              </h1>
              <p className="text-lg sm:text-xl text-green-600 mb-6 leading-relaxed">
                Track your daily fiber intake using our Quick Fiber Check scoring system
              </p>
              <div className="inline-flex items-center gap-2 bg-green-100 px-4 py-2 rounded-full">
                <span className="text-sm font-medium text-green-700">🎯 Goal: 40+ grams daily</span>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative animate-scale-in">
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-500/20 rounded-3xl blur-2xl"></div>
              <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                <Image
                  src="/images/spices-spoons.jpg"
                  alt="Beautiful arrangement of various spices and seasonings representing fiber-rich foods"
                  width={500}
                  height={400}
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-green-900/30 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="glass-green p-3 rounded-xl">
                    <p className="text-white font-semibold text-sm">
                      🌾 Fiber-rich spices and seasonings for optimal health
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Scoring Guide */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Card className="card-enhanced shadow-large overflow-hidden">
                <CardHeader className="gradient-secondary">
                  <CardTitle className="text-green-800 flex items-center gap-2">
                    <span className="text-2xl">📊</span>
                    Fiber Scoring Guide
                  </CardTitle>
                  <CardDescription className="font-medium">Each point = 1 gram of fiber</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {Object.entries(fiberScores).map(([food, score]) => (
                      <div
                        key={food}
                        className="flex justify-between items-center p-4 bg-white border border-gray-100 rounded-xl hover:bg-green-50 hover:border-green-200 transition-all cursor-pointer group shadow-soft hover:shadow-medium"
                        onClick={() => {
                          setSelectedFood(food)
                          setNewScore(score.toString())
                        }}
                      >
                        <span className="text-sm font-medium text-gray-700 group-hover:text-green-700 transition-colors">
                          {food}
                        </span>
                        <span className="font-bold text-green-600 bg-green-100 px-3 py-1 rounded-full text-sm group-hover:scale-110 transition-transform">
                          {score} pts
                        </span>
                      </div>
                    ))}
                  </div>
                  {selectedFood && (
                    <div className="mt-6 p-4 bg-green-50 border-2 border-green-200 rounded-xl animate-scale-in">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-green-800">Selected: {selectedFood}</span>
                        <Button size="sm" onClick={addSelectedFood} className="btn-primary group">
                          <Plus className="h-4 w-4 mr-1 group-hover:scale-110 transition-transform" /> Add
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Tracker */}
            <div className="space-y-6">
              {/* Add Food */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <Card className="card-enhanced shadow-large">
                  <CardHeader className="gradient-secondary">
                    <CardTitle className="text-green-800 flex items-center gap-2">
                      <span className="text-2xl">➕</span>
                      Add Custom Food
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-6">
                    <div>
                      <Label htmlFor="food" className="text-green-800 font-medium">
                        Food Item
                      </Label>
                      <Input
                        id="food"
                        value={newFood}
                        onChange={(e) => setNewFood(e.target.value)}
                        placeholder="e.g., 1 cup broccoli"
                        className="border-green-200 focus:border-green-400 focus:ring-green-400 rounded-xl"
                      />
                    </div>
                    <div>
                      <Label htmlFor="score" className="text-green-800 font-medium">
                        Fiber Score
                      </Label>
                      <Input
                        id="score"
                        type="number"
                        value={newScore}
                        onChange={(e) => setNewScore(e.target.value)}
                        placeholder="Enter points"
                        className="border-green-200 focus:border-green-400 focus:ring-green-400 rounded-xl"
                      />
                    </div>
                    <Button
                      onClick={addEntry}
                      className="w-full btn-primary shadow-medium hover:shadow-large transition-all"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Food
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Current Score */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                <Card
                  className={`${interpretation.bgColor} border-2 ${interpretation.borderColor} shadow-large card-hover`}
                >
                  <CardHeader>
                    <CardTitle className="text-2xl text-center flex items-center justify-center gap-3">
                      <span className="text-3xl">🎯</span>
                      Total Fiber Score:
                      <span
                        className={`${interpretation.color} bg-white px-4 py-2 rounded-full shadow-medium text-3xl font-bold`}
                      >
                        {totalScore}
                      </span>
                    </CardTitle>
                    <CardDescription className="text-center">
                      <span className={`font-bold ${interpretation.color} text-xl`}>{interpretation.level}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-center text-gray-700 leading-relaxed">{interpretation.message}</p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Food Entries */}
              {entries.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <Card className="card-enhanced shadow-large">
                    <CardHeader className="gradient-secondary">
                      <CardTitle className="text-green-800 flex items-center gap-2">
                        <span className="text-2xl">📝</span>
                        Today's Foods
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        {entries.map((entry, index) => (
                          <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className="flex justify-between items-center p-4 bg-white border border-gray-100 rounded-xl hover:bg-red-50 hover:border-red-200 transition-all group shadow-soft"
                          >
                            <span className="text-sm font-medium text-gray-700 group-hover:text-red-700 transition-colors">
                              {entry.food}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-green-600 bg-green-100 px-3 py-1 rounded-full text-sm">
                                {entry.score} pts
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => removeEntry(entry.id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl group-hover:scale-110 transition-all"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </div>
          </div>

          {/* Tips Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-12"
          >
            <Card className="card-enhanced shadow-large gradient-accent">
              <CardHeader>
                <CardTitle className="text-green-800 text-center text-2xl flex items-center justify-center gap-2">
                  <span className="text-3xl">💡</span>
                  Fiber Tips & Benefits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-white p-6 rounded-2xl shadow-medium">
                    <h3 className="font-bold mb-4 text-green-800 flex items-center text-lg">
                      <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3 text-green-600 text-sm font-bold">
                        1
                      </span>
                      Why Fiber Matters
                    </h3>
                    <ul className="text-sm space-y-3 text-gray-600 pl-11">
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Helps you feel fuller on fewer calories
                      </li>
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Rids your system of excess toxins and hormones
                      </li>
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Controls cholesterol levels (soluble fiber)
                      </li>
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Keeps intestinal contents moving (insoluble fiber)
                      </li>
                    </ul>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-medium">
                    <h3 className="font-bold mb-4 text-green-800 flex items-center text-lg">
                      <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3 text-green-600 text-sm font-bold">
                        2
                      </span>
                      Best Fiber Sources
                    </h3>
                    <ul className="text-sm space-y-3 text-gray-600 pl-11">
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Vegetables, fruits, beans, and whole grains
                      </li>
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Oats, barley, and legumes (soluble fiber)
                      </li>
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Wheat, vegetables, and grains (insoluble fiber)
                      </li>
                      <li className="relative before:absolute before:w-2 before:h-2 before:bg-green-400 before:rounded-full before:-left-6 before:top-1.5">
                        Aim for 40+ grams per day
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

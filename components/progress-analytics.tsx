"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Wheat,
  Droplets,
  CheckCircle2,
  Calendar,
  Award,
  Target,
} from "lucide-react"

interface ProgressAnalyticsProps {
  userId: string
}

interface DailyData {
  date: string
  fiber: number
  water: number
  dailyDozen: number
  fiberGoal: number
  waterGoal: number
}

type TimeRange = "7d" | "30d" | "90d"

export function ProgressAnalytics({ userId }: ProgressAnalyticsProps) {
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<TimeRange>("7d")
  const [data, setData] = useState<DailyData[]>([])
  const [goals, setGoals] = useState({ fiber: 30, water: 8 })

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      const startDateStr = startDate.toISOString().split("T")[0]

      try {
        const [fiberResult, hydrationResult, dozenResult, goalsResult] = await Promise.all([
          supabase
            .from("fiber_logs")
            .select("date, total_grams, goal_grams")
            .eq("user_id", userId)
            .gte("date", startDateStr)
            .order("date", { ascending: true }),
          supabase
            .from("hydration_logs")
            .select("date, glasses, goal")
            .eq("user_id", userId)
            .gte("date", startDateStr)
            .order("date", { ascending: true }),
          supabase
            .from("daily_dozen_logs")
            .select("date, total_completed")
            .eq("user_id", userId)
            .gte("date", startDateStr)
            .order("date", { ascending: true }),
          supabase
            .from("nutrition_goals")
            .select("daily_fiber_goal, daily_water_glasses")
            .eq("user_id", userId)
            .single(),
        ])

        if (goalsResult.data) {
          setGoals({
            fiber: goalsResult.data.daily_fiber_goal || 30,
            water: goalsResult.data.daily_water_glasses || 8,
          })
        }

        // Combine all data by date
        const dateMap = new Map<string, DailyData>()
        
        // Initialize all dates in range
        for (let i = 0; i < days; i++) {
          const d = new Date()
          d.setDate(d.getDate() - (days - 1 - i))
          const dateStr = d.toISOString().split("T")[0]
          dateMap.set(dateStr, {
            date: dateStr,
            fiber: 0,
            water: 0,
            dailyDozen: 0,
            fiberGoal: goalsResult.data?.daily_fiber_goal || 30,
            waterGoal: goalsResult.data?.daily_water_glasses || 8,
          })
        }

        // Populate fiber data
        fiberResult.data?.forEach((log: any) => {
          const existing = dateMap.get(log.date)
          if (existing) {
            existing.fiber = log.total_grams || 0
            existing.fiberGoal = log.goal_grams || goals.fiber
          }
        })

        // Populate hydration data
        hydrationResult.data?.forEach((log: any) => {
          const existing = dateMap.get(log.date)
          if (existing) {
            existing.water = log.glasses || 0
            existing.waterGoal = log.goal || goals.water
          }
        })

        // Populate daily dozen data
        dozenResult.data?.forEach((log: any) => {
          const existing = dateMap.get(log.date)
          if (existing) {
            existing.dailyDozen = log.total_completed || 0
          }
        })

        setData(Array.from(dateMap.values()))
      } catch (error) {
        console.error("Error fetching analytics data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (userId) {
      fetchData()
    }
  }, [userId, timeRange, supabase, goals.fiber, goals.water])

  // Calculate statistics
  const stats = useMemo(() => {
    if (data.length === 0) return null

    const avgFiber = data.reduce((sum, d) => sum + d.fiber, 0) / data.length
    const avgWater = data.reduce((sum, d) => sum + d.water, 0) / data.length
    const avgDozen = data.reduce((sum, d) => sum + d.dailyDozen, 0) / data.length

    // Trend calculation (compare first half to second half)
    const halfIndex = Math.floor(data.length / 2)
    const firstHalf = data.slice(0, halfIndex)
    const secondHalf = data.slice(halfIndex)

    const firstFiberAvg = firstHalf.reduce((sum, d) => sum + d.fiber, 0) / firstHalf.length || 0
    const secondFiberAvg = secondHalf.reduce((sum, d) => sum + d.fiber, 0) / secondHalf.length || 0
    const fiberTrend = secondFiberAvg - firstFiberAvg

    const firstWaterAvg = firstHalf.reduce((sum, d) => sum + d.water, 0) / firstHalf.length || 0
    const secondWaterAvg = secondHalf.reduce((sum, d) => sum + d.water, 0) / secondHalf.length || 0
    const waterTrend = secondWaterAvg - firstWaterAvg

    // Days meeting goals
    const daysMetFiberGoal = data.filter((d) => d.fiber >= d.fiberGoal).length
    const daysMetWaterGoal = data.filter((d) => d.water >= d.waterGoal).length
    const daysMetDozenGoal = data.filter((d) => d.dailyDozen >= 20).length

    // Current streak
    let streak = 0
    for (let i = data.length - 1; i >= 0; i--) {
      if (data[i].dailyDozen >= 20) {
        streak++
      } else {
        break
      }
    }

    return {
      avgFiber: Math.round(avgFiber * 10) / 10,
      avgWater: Math.round(avgWater * 10) / 10,
      avgDozen: Math.round(avgDozen * 10) / 10,
      fiberTrend: Math.round(fiberTrend * 10) / 10,
      waterTrend: Math.round(waterTrend * 10) / 10,
      daysMetFiberGoal,
      daysMetWaterGoal,
      daysMetDozenGoal,
      streak,
      totalDays: data.length,
    }
  }, [data])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    if (timeRange === "7d") {
      return date.toLocaleDateString("en-US", { weekday: "short" })
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const TrendIndicator = ({ value }: { value: number }) => {
    if (Math.abs(value) < 0.5) {
      return <Minus className="h-4 w-4 text-muted-foreground" />
    }
    if (value > 0) {
      return <TrendingUp className="h-4 w-4 text-green-500" />
    }
    return <TrendingDown className="h-4 w-4 text-red-500" />
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              Progress Analytics
            </CardTitle>
            <CardDescription>Track your nutrition journey over time</CardDescription>
          </div>
          <div className="flex gap-2">
            {(["7d", "30d", "90d"] as const).map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeRange(range)}
                className={timeRange === range ? "bg-emerald-600" : "bg-transparent"}
              >
                {range === "7d" ? "Week" : range === "30d" ? "Month" : "Quarter"}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Stats Summary */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
              <div className="flex items-center gap-2 mb-1">
                <Wheat className="h-4 w-4 text-emerald-600" />
                <span className="text-xs text-muted-foreground">Avg Fiber</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{stats.avgFiber}g</span>
                <TrendIndicator value={stats.fiberTrend} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.daysMetFiberGoal}/{stats.totalDays} days on goal
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/30">
              <div className="flex items-center gap-2 mb-1">
                <Droplets className="h-4 w-4 text-green-600" />
                <span className="text-xs text-muted-foreground">Avg Water</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{stats.avgWater}</span>
                <TrendIndicator value={stats.waterTrend} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.daysMetWaterGoal}/{stats.totalDays} days on goal
              </p>
            </div>
            <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/30">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-xs text-muted-foreground">Avg Daily Dozen</span>
              </div>
              <span className="text-lg font-bold">{stats.avgDozen}/24</span>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.daysMetDozenGoal}/{stats.totalDays} days completed
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30">
              <div className="flex items-center gap-2 mb-1">
                <Award className="h-4 w-4 text-amber-600" />
                <span className="text-xs text-muted-foreground">Current Streak</span>
              </div>
              <span className="text-lg font-bold">{stats.streak} days</span>
              <p className="text-xs text-muted-foreground mt-1">Daily Dozen streak</p>
            </div>
          </div>
        )}

        <Tabs defaultValue="fiber" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="fiber" className="text-xs sm:text-sm">
              <Wheat className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              Fiber
            </TabsTrigger>
            <TabsTrigger value="hydration" className="text-xs sm:text-sm">
              <Droplets className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              Hydration
            </TabsTrigger>
            <TabsTrigger value="dailydozen" className="text-xs sm:text-sm">
              <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              Daily Dozen
            </TabsTrigger>
          </TabsList>

          <TabsContent value="fiber">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip
                    labelFormatter={(label) =>
                      new Date(label).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      })
                    }
                    formatter={(value: number) => [`${value}g`, "Fiber"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <ReferenceLine
                    y={goals.fiber}
                    stroke="#10b981"
                    strokeDasharray="5 5"
                    label={{ value: "Goal", position: "right", fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="fiber"
                    stroke="#10b981"
                    fill="#10b98133"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="hydration">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip
                    labelFormatter={(label) =>
                      new Date(label).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      })
                    }
                    formatter={(value: number) => [`${value} glasses`, "Water"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <ReferenceLine
                    y={goals.water}
                    stroke="#22c55e"
                    strokeDasharray="5 5"
                    label={{ value: "Goal", position: "right", fontSize: 12 }}
                  />
                  <Bar dataKey="water" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="dailydozen">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatDate}
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis domain={[0, 24]} tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <Tooltip
                    labelFormatter={(label) =>
                      new Date(label).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      })
                    }
                    formatter={(value: number) => [`${value}/24 servings`, "Daily Dozen"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <ReferenceLine
                    y={20}
                    stroke="#22c55e"
                    strokeDasharray="5 5"
                    label={{ value: "Target", position: "right", fontSize: 12 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="dailyDozen"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ fill: "#22c55e", strokeWidth: 0, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

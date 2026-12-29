"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { createClient } from "@/lib/supabase/client"
import { toast } from "@/hooks/use-toast"
import {
  Target,
  Settings,
  Wheat,
  Droplets,
  Flame,
  Dumbbell,
  Trophy,
  Star,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"

interface GoalTrackingCardProps {
  userId: string
  compact?: boolean
}

interface Goals {
  fiber: number
  water: number
  calories: number
  protein: number
}

interface DailyProgress {
  fiber: number
  water: number
  calories: number
  protein: number
  dailyDozen: number
}

interface WeeklyProgress {
  daysMetFiber: number
  daysMetWater: number
  daysMetCalories: number
  totalDays: number
}

export function GoalTrackingCard({ userId, compact = false }: GoalTrackingCardProps) {
  const [goals, setGoals] = useState<Goals>({
    fiber: 30,
    water: 8,
    calories: 2000,
    protein: 50,
  })
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    fiber: 0,
    water: 0,
    calories: 0,
    protein: 0,
    dailyDozen: 0,
  })
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgress>({
    daysMetFiber: 0,
    daysMetWater: 0,
    daysMetCalories: 0,
    totalDays: 7,
  })
  const [editGoals, setEditGoals] = useState<Goals>({ ...goals })
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [loading, setLoading] = useState(true)

  const supabase = useMemo(() => createClient(), [])
  const today = new Date().toISOString().split("T")[0]

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return

      try {
        // Fetch goals
        const { data: goalsData } = await supabase
          .from("nutrition_goals")
          .select("*")
          .eq("user_id", userId)
          .single()

        if (goalsData) {
          setGoals({
            fiber: goalsData.daily_fiber_goal || 30,
            water: goalsData.daily_water_glasses || 8,
            calories: goalsData.daily_calorie_goal || 2000,
            protein: goalsData.daily_protein_goal || 50,
          })
          setEditGoals({
            fiber: goalsData.daily_fiber_goal || 30,
            water: goalsData.daily_water_glasses || 8,
            calories: goalsData.daily_calorie_goal || 2000,
            protein: goalsData.daily_protein_goal || 50,
          })
        }

        // Fetch today's progress
        const [fiberLog, hydrationLog, dozenLog] = await Promise.all([
          supabase
            .from("fiber_logs")
            .select("total_grams")
            .eq("user_id", userId)
            .eq("date", today)
            .single(),
          supabase
            .from("hydration_logs")
            .select("glasses")
            .eq("user_id", userId)
            .eq("date", today)
            .single(),
          supabase
            .from("daily_dozen_logs")
            .select("total_completed")
            .eq("user_id", userId)
            .eq("date", today)
            .single(),
        ])

        setDailyProgress({
          fiber: fiberLog.data?.total_grams || 0,
          water: hydrationLog.data?.glasses || 0,
          calories: 0, // Would come from meal tracking
          protein: 0, // Would come from meal tracking
          dailyDozen: dozenLog.data?.total_completed || 0,
        })

        // Fetch weekly progress
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        const weekAgoStr = weekAgo.toISOString().split("T")[0]

        const [weeklyFiber, weeklyHydration] = await Promise.all([
          supabase
            .from("fiber_logs")
            .select("total_grams, goal_grams")
            .eq("user_id", userId)
            .gte("date", weekAgoStr),
          supabase
            .from("hydration_logs")
            .select("glasses, goal")
            .eq("user_id", userId)
            .gte("date", weekAgoStr),
        ])

        const fiberDaysMet = (weeklyFiber.data || []).filter(
          (d: any) => d.total_grams >= (d.goal_grams || goals.fiber)
        ).length
        const waterDaysMet = (weeklyHydration.data || []).filter(
          (d: any) => d.glasses >= (d.goal || goals.water)
        ).length

        setWeeklyProgress({
          daysMetFiber: fiberDaysMet,
          daysMetWater: waterDaysMet,
          daysMetCalories: 0,
          totalDays: 7,
        })
      } catch (error) {
        console.error("Error fetching goal data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [userId, today, supabase, goals.fiber, goals.water])

  const saveGoals = async () => {
    try {
      const { error } = await supabase.from("nutrition_goals").upsert(
        {
          user_id: userId,
          daily_fiber_goal: editGoals.fiber,
          daily_water_glasses: editGoals.water,
          daily_calorie_goal: editGoals.calories,
          daily_protein_goal: editGoals.protein,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      )

      if (error) throw error

      setGoals(editGoals)
      setShowEditDialog(false)
      toast({
        title: "Goals updated!",
        description: "Your nutrition goals have been saved.",
      })
    } catch (error) {
      console.error("Error saving goals:", error)
      toast({
        title: "Error",
        description: "Failed to save goals. Please try again.",
        variant: "destructive",
      })
    }
  }

  // Calculate percentages
  const fiberPercent = Math.min((dailyProgress.fiber / goals.fiber) * 100, 100)
  const waterPercent = Math.min((dailyProgress.water / goals.water) * 100, 100)
  const dozenPercent = Math.min((dailyProgress.dailyDozen / 24) * 100, 100)

  // Calculate weekly success rate
  const weeklySuccessRate = Math.round(
    ((weeklyProgress.daysMetFiber + weeklyProgress.daysMetWater) /
      (weeklyProgress.totalDays * 2)) *
      100
  )

  if (compact) {
    return (
      <Card className="border-emerald-200 dark:border-emerald-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Target className="h-4 w-4 text-emerald-600" />
            Today's Goals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Fiber */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1">
                <Wheat className="h-3 w-3 text-emerald-600" />
                Fiber
              </span>
              <span>
                {dailyProgress.fiber}g / {goals.fiber}g
              </span>
            </div>
            <Progress value={fiberPercent} className="h-1.5" />
          </div>

          {/* Water */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1">
                <Droplets className="h-3 w-3 text-green-600" />
                Water
              </span>
              <span>
                {dailyProgress.water} / {goals.water} glasses
              </span>
            </div>
            <Progress value={waterPercent} className="h-1.5 [&>div]:bg-green-500" />
          </div>

          {/* Daily Dozen */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 text-amber-600" />
                Daily Dozen
              </span>
              <span>{dailyProgress.dailyDozen}/24</span>
            </div>
            <Progress value={dozenPercent} className="h-1.5 [&>div]:bg-amber-500" />
          </div>

          <Link href="/dashboard" className="block pt-1">
            <Button variant="ghost" size="sm" className="w-full text-xs h-7">
              View Full Dashboard <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-emerald-600" />
              Goal Tracking
            </CardTitle>
            <CardDescription>Track your daily and weekly nutrition goals</CardDescription>
          </div>
          <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="bg-transparent">
                <Settings className="h-4 w-4 mr-2" />
                Edit Goals
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Your Goals</DialogTitle>
                <DialogDescription>
                  Customize your daily nutrition targets
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      <Wheat className="h-4 w-4 text-emerald-600" />
                      Daily Fiber Goal
                    </Label>
                    <span className="text-sm font-medium">{editGoals.fiber}g</span>
                  </div>
                  <Slider
                    value={[editGoals.fiber]}
                    onValueChange={([v]) => setEditGoals((g) => ({ ...g, fiber: v }))}
                    min={15}
                    max={60}
                    step={1}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-green-600" />
                      Daily Water Goal
                    </Label>
                    <span className="text-sm font-medium">{editGoals.water} glasses</span>
                  </div>
                  <Slider
                    value={[editGoals.water]}
                    onValueChange={([v]) => setEditGoals((g) => ({ ...g, water: v }))}
                    min={4}
                    max={16}
                    step={1}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      <Flame className="h-4 w-4 text-orange-600" />
                      Daily Calorie Goal
                    </Label>
                    <span className="text-sm font-medium">{editGoals.calories} kcal</span>
                  </div>
                  <Slider
                    value={[editGoals.calories]}
                    onValueChange={([v]) => setEditGoals((g) => ({ ...g, calories: v }))}
                    min={1200}
                    max={4000}
                    step={100}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      <Dumbbell className="h-4 w-4 text-emerald-600" />
                      Daily Protein Goal
                    </Label>
                    <span className="text-sm font-medium">{editGoals.protein}g</span>
                  </div>
                  <Slider
                    value={[editGoals.protein]}
                    onValueChange={([v]) => setEditGoals((g) => ({ ...g, protein: v }))}
                    min={30}
                    max={150}
                    step={5}
                  />
                </div>

                <Button onClick={saveGoals} className="w-full bg-emerald-600 hover:bg-emerald-700">
                  Save Goals
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Weekly Progress Banner */}
        <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 border border-emerald-200 dark:border-emerald-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-emerald-100 dark:bg-emerald-900">
                <Trophy className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="font-medium">Weekly Success Rate</p>
                <p className="text-sm text-muted-foreground">
                  {weeklyProgress.daysMetFiber + weeklyProgress.daysMetWater} of{" "}
                  {weeklyProgress.totalDays * 2} goals met this week
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-emerald-600">{weeklySuccessRate}%</span>
              {weeklySuccessRate >= 80 && (
                <Badge className="ml-2 bg-emerald-100 text-emerald-700">Great!</Badge>
              )}
            </div>
          </div>
        </div>

        {/* Daily Progress */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fiber Progress */}
          <div className="p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900">
                  <Wheat className="h-4 w-4 text-emerald-600" />
                </div>
                <span className="font-medium">Fiber</span>
              </div>
              <span className="text-lg font-bold text-emerald-600">{Math.round(fiberPercent)}%</span>
            </div>
            <Progress value={fiberPercent} className="h-2 mb-2" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{dailyProgress.fiber}g consumed</span>
              <span>Goal: {goals.fiber}g</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {weeklyProgress.daysMetFiber}/{weeklyProgress.totalDays} days met this week
            </p>
          </div>

          {/* Water Progress */}
          <div className="p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900">
                  <Droplets className="h-4 w-4 text-green-600" />
                </div>
                <span className="font-medium">Hydration</span>
              </div>
              <span className="text-lg font-bold text-green-600">{Math.round(waterPercent)}%</span>
            </div>
            <Progress value={waterPercent} className="h-2 mb-2 [&>div]:bg-green-500" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{dailyProgress.water} glasses</span>
              <span>Goal: {goals.water} glasses</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {weeklyProgress.daysMetWater}/{weeklyProgress.totalDays} days met this week
            </p>
          </div>

          {/* Daily Dozen Progress */}
          <div className="p-4 rounded-lg border md:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-amber-100 dark:bg-amber-900">
                  <Star className="h-4 w-4 text-amber-600" />
                </div>
                <span className="font-medium">Daily Dozen Checklist</span>
              </div>
              <span className="text-lg font-bold text-amber-600">{Math.round(dozenPercent)}%</span>
            </div>
            <Progress value={dozenPercent} className="h-2 mb-2 [&>div]:bg-amber-500" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{dailyProgress.dailyDozen} servings logged</span>
              <span>Goal: 24 servings</span>
            </div>
            <Link href="/daily-dozen" className="block mt-3">
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                Log Daily Dozen <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

"use client"

import { useState, useEffect } from "react"
import { X, ChevronRight, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface TooltipStep {
  target: string
  title: string
  description: string
  position?: "top" | "bottom" | "left" | "right"
}

interface OnboardingTooltipProps {
  steps: TooltipStep[]
  storageKey: string
  onComplete?: () => void
}

export function OnboardingTooltip({ steps, storageKey, onComplete }: OnboardingTooltipProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem(storageKey)
    if (!hasSeenOnboarding) {
      setIsVisible(true)
      updatePosition()
    }
  }, [storageKey])

  useEffect(() => {
    if (isVisible) {
      updatePosition()
    }
  }, [currentStep, isVisible])

  const updatePosition = () => {
    const step = steps[currentStep]
    if (!step) return

    const element = document.querySelector(step.target)
    if (!element) return

    const rect = element.getBoundingClientRect()
    const scrollTop = window.scrollY
    const scrollLeft = window.scrollX

    const top = rect.bottom + scrollTop + 10
    let left = rect.left + scrollLeft + rect.width / 2 - 150

    // Adjust for screen edges
    if (left < 10) left = 10
    if (left + 300 > window.innerWidth) left = window.innerWidth - 310

    setPosition({ top, left })
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1)
    } else {
      handleComplete()
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  const handleComplete = () => {
    localStorage.setItem(storageKey, "true")
    setIsVisible(false)
    onComplete?.()
  }

  const handleSkip = () => {
    handleComplete()
  }

  if (!isVisible || !steps[currentStep]) return null

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/30 z-[100]" onClick={handleSkip} />

      {/* Tooltip */}
      <Card
        className="fixed z-[101] w-[280px] sm:w-[300px] p-4 shadow-lg animate-in fade-in slide-in-from-bottom-2"
        style={{ top: position.top, left: position.left }}
      >
        <button
          onClick={handleSkip}
          className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 className="font-semibold text-sm sm:text-base mb-1">{steps[currentStep].title}</h3>
        <p className="text-xs sm:text-sm text-muted-foreground mb-4">{steps[currentStep].description}</p>

        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  index === currentStep ? "bg-emerald-500" : "bg-muted"
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button variant="ghost" size="sm" onClick={handlePrev} className="text-xs">
                <ChevronLeft className="h-3 w-3 mr-1" />
                Back
              </Button>
            )}
            <Button size="sm" onClick={handleNext} className="bg-emerald-600 hover:bg-emerald-700 text-xs">
              {currentStep === steps.length - 1 ? "Got it!" : "Next"}
              {currentStep < steps.length - 1 && <ChevronRight className="h-3 w-3 ml-1" />}
            </Button>
          </div>
        </div>
      </Card>
    </>
  )
}

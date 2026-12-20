"use client"

import { useState, useEffect } from "react"
import { X, Download, Smartphone } from "lucide-react"
import { Button } from "@/components/ui/button"

export function AppInstallBanner() {
  const [isVisible, setIsVisible] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)

  useEffect(() => {
    // Check if banner was dismissed
    const dismissed = localStorage.getItem("vitavege_install_dismissed")
    const dismissedAt = dismissed ? parseInt(dismissed) : 0
    const daysSinceDismissed = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24)
    
    // Show again after 7 days
    if (daysSinceDismissed < 7) return

    // Check if already installed or in standalone mode
    if (window.matchMedia("(display-mode: standalone)").matches) return
    
    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsVisible(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    // For iOS/Safari - show manual install instructions
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
    
    if (isIOS || isSafari) {
      // Show banner for iOS with manual instructions
      setTimeout(() => setIsVisible(true), 2000)
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === "accepted") {
        setIsVisible(false)
      }
      setDeferredPrompt(null)
    } else {
      // For iOS - show instructions
      alert("To install: Tap the Share button in Safari, then 'Add to Home Screen'")
    }
  }

  const handleDismiss = () => {
    localStorage.setItem("vitavege_install_dismissed", Date.now().toString())
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-emerald-600 to-green-600 text-white px-4 py-3 shadow-lg animate-in slide-in-from-top duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 rounded-xl p-2">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-sm">Get the VitaVege App</p>
            <p className="text-xs text-white/80">Install for faster access and offline features</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            onClick={handleInstall}
            size="sm"
            className="bg-white text-emerald-700 hover:bg-white/90 font-semibold"
          >
            <Download className="h-4 w-4 mr-1" />
            Install
          </Button>
          <button
            onClick={handleDismiss}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            aria-label="Dismiss"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

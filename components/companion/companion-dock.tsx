"use client"

import { MessageCircle, Scan, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NutritionChat } from "@/components/nutrition/nutrition-chat"
import { NutritionScanner } from "@/components/nutrition/nutrition-scanner"
import { cn } from "@/lib/utils"
import type { DayMetrics, ProductSummary } from "@/components/companion/types"

export type DockPanel = "chat" | "scanner"

interface CompanionDockProps {
  panel: DockPanel | null
  onPanelChange: (panel: DockPanel | null) => void
  products: ProductSummary[]
  scannerEnabled: boolean
  selectedProduct: ProductSummary | null
  isSignedIn: boolean
  displayName: string | null
  metrics: DayMetrics
  onLogWater: () => void
}

export function CompanionDock({
  panel,
  onPanelChange,
  products,
  scannerEnabled,
  selectedProduct,
  isSignedIn,
  displayName,
  metrics,
  onLogWater,
}: CompanionDockProps) {
  const isOpen = panel !== null

  const dockButton = (value: DockPanel, label: string, icon: LucideIcon) => {
    const Icon = icon
    const active = panel === value
    return (
      <Button
        type="button"
        size="sm"
        variant={active ? "default" : "ghost"}
        aria-haspopup="dialog"
        aria-expanded={isOpen && active}
        onClick={() => onPanelChange(active ? null : value)}
        className={cn("h-10 rounded-full px-3 sm:px-4", !active && "text-foreground hover:bg-muted")}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{label}</span>
        <span className="sr-only sm:hidden">{label}</span>
      </Button>
    )
  }

  return (
    <>
      <div
        role="group"
        aria-label="Nutrition companion tools"
        className="fixed bottom-20 right-4 z-40 flex items-center gap-1 rounded-full border border-border bg-background/95 p-1 shadow-lg backdrop-blur md:bottom-6 md:right-6"
      >
        {dockButton("chat", "Assistant", MessageCircle)}
        {dockButton("scanner", "Scanner", Scan)}
      </div>

      <Sheet
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onPanelChange(null)
        }}
      >
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader className="space-y-1 border-b border-border px-5 py-4 pr-12 text-left">
            <SheetTitle className="text-base">
              {panel === "scanner" ? "Nutrition scanner" : "Nutrition assistant"}
            </SheetTitle>
            <SheetDescription className="text-sm">
              {panel === "scanner"
                ? "Look up a packaged food and check it against your daily reference values."
                : "Quick next steps based on today's fiber, water and Daily Dozen."}
            </SheetDescription>
          </SheetHeader>

          <Tabs
            value={panel ?? "chat"}
            onValueChange={(value) => onPanelChange(value as DockPanel)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="px-5 pt-4">
              <TabsList className="grid w-full grid-cols-2 rounded-full p-1">
                <TabsTrigger value="chat" className="rounded-full">
                  Assistant
                </TabsTrigger>
                <TabsTrigger value="scanner" className="rounded-full">
                  Scanner
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="chat" className="mt-0 min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <NutritionChat
                isSignedIn={isSignedIn}
                displayName={displayName}
                metrics={metrics}
                onLogWater={onLogWater}
              />
            </TabsContent>

            <TabsContent value="scanner" className="mt-0 min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <NutritionScanner
                key={selectedProduct?.id ?? "search"}
                products={products}
                initialProduct={selectedProduct}
                enabled={scannerEnabled}
                isSignedIn={isSignedIn}
              />
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>
    </>
  )
}

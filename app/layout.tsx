import type React from "react"
import type { Metadata, Viewport } from "next"
import { Mona_Sans as FontSans } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { Header } from "@/components/ui/header"
import { Footer } from "@/components/ui/footer"
import { ChatbotAvatar } from "@/components/chatbot-avatar"
import { MobileBottomNav } from "@/components/ui/mobile-bottom-nav"
import { Toaster } from "@/components/ui/toaster"
import { NotificationSchedulerProvider } from "@/components/notification-scheduler-provider"
import { QuickActionsFAB } from "@/components/quick-actions-fab"
import { CartProvider } from "@/contexts/cart-context"
import { ThemeProvider } from "@/components/theme-provider"
import { FeatureAccessGate } from "@/components/feature-access-gate"
import { APP_FEATURES, DEFAULT_APP_FEATURE_SETTINGS, type AppFeatureSettings } from "@/lib/app-features"
import { createClient } from "@/lib/supabase/server"

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: "VitaVege Nutrition - Plant-Based Health Companion",
  description:
    "Your complete plant-based nutrition companion. Track fiber, plan meals, and optimize your health with science-based tools.",
  generator: "v0.dev",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VitaVege",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#00BF63",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: featureRows } = await (supabase as any)
    .from("app_settings")
    .select("key,value")
    .in("key", APP_FEATURES.map((feature) => feature.settingKey))

  const featureSettings = { ...DEFAULT_APP_FEATURE_SETTINGS } as AppFeatureSettings
  for (const row of featureRows ?? []) {
    const feature = APP_FEATURES.find((candidate) => candidate.settingKey === row.key)
    if (feature && typeof row.value?.enabled === "boolean") {
      featureSettings[feature.key] = row.value.enabled
    }
  }

  return (
    <html lang="en" className="scroll-smooth bg-background" suppressHydrationWarning>
      <body className={cn("min-h-screen font-sans antialiased bg-background text-foreground", fontSans.variable)}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <CartProvider>
            <NotificationSchedulerProvider>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
              >
                Skip to main content
              </a>
              <div className="flex flex-col min-h-screen">
                <Header />
                <main id="main-content" tabIndex={-1} className="flex-1 pb-20 outline-none md:pb-0">
                  <FeatureAccessGate settings={featureSettings}>{children}</FeatureAccessGate>
                </main>
                <Footer />
                <ChatbotAvatar />
                <MobileBottomNav />
                <QuickActionsFAB />
                <Toaster />
              </div>
            </NotificationSchedulerProvider>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

import type React from "react"
import type { Metadata } from "next"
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
  themeColor: "#059669",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "VitaVege",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={cn("min-h-screen font-sans antialiased bg-background text-foreground", fontSans.variable)}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <CartProvider>
            <NotificationSchedulerProvider>
              <div className="flex flex-col min-h-screen">
                <Header />
                <main className="flex-1 pb-20 md:pb-0">{children}</main>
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

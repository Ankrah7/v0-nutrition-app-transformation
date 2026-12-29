"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, Clock3 } from "lucide-react"
import { APP_FEATURES, APP_FEATURE_BY_ROUTE, type AppFeatureSettings } from "@/lib/app-features"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function FeatureAccessGate({
  children,
  settings,
}: {
  children: ReactNode
  settings: AppFeatureSettings
}) {
  const pathname = usePathname()
  const disabledFeature = APP_FEATURE_BY_ROUTE.find(
    ({ route, key }) => (pathname === route || pathname.startsWith(`${route}/`)) && !settings[key],
  )

  if (!disabledFeature) return children

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-4 py-12" aria-labelledby="coming-soon-title">
      <Card className="w-full max-w-xl border-border shadow-sm">
        <CardContent className="flex flex-col items-center gap-5 px-6 py-12 text-center sm:px-10">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <Clock3 aria-hidden="true" className="size-7" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Coming Soon</p>
            <h1 id="coming-soon-title" className="text-balance text-3xl font-bold tracking-tight text-foreground">
              {APP_FEATURES.find(({ key }) => key === disabledFeature.key)?.label ?? "This feature"}
            </h1>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              This companion feature is temporarily unavailable while we prepare it for you.
            </p>
          </div>
          <Button asChild variant="outline" className="mt-2 rounded-full">
            <Link href="/">
              <ArrowLeft data-icon="inline-start" />
              Back to companion
            </Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  )
}

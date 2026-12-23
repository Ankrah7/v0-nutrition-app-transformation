import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { hasCompletedOnboarding } from "@/lib/onboarding"
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard"

export const metadata: Metadata = {
  title: "Personalize your nutrition | VitaVege",
  description: "Tell us how you eat, what to avoid, and your health goals to personalize your VitaVege experience.",
}

export default async function OnboardingPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login?redirect=/onboarding")
  }

  if (await hasCompletedOnboarding(supabase, user.id)) {
    redirect("/dashboard")
  }

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("username, display_name, body_organs")
    .eq("id", user.id)
    .maybeSingle()

  return (
    <OnboardingWizard
      user={{
        id: user.id,
        email: user.email ?? null,
        displayName: profile?.display_name || profile?.username || null,
      }}
      initialBodyOrgans={(profile?.body_organs as string[] | null) ?? []}
    />
  )
}

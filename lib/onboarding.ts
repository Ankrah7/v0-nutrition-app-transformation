import type { SupabaseClient } from "@supabase/supabase-js"

// A user counts as onboarded once their personalization preferences row exists.
// Existing accounts already have one; new accounts create it when they finish or skip onboarding.
export async function hasCompletedOnboarding(supabase: SupabaseClient<any>, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_preferences")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle()

  if (error) {
    // Fail open so a transient lookup error never traps a returning user in onboarding.
    console.error("[v0] Error checking onboarding status:", error)
    return true
  }

  return Boolean(data)
}

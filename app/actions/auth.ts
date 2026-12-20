"use server"

import { createClient } from "@/lib/supabase/server"

export async function createUserProfile(userId: string, username: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("user_profiles").insert({
    id: userId,
    username: username.trim().toLowerCase(),
  })

  if (error) throw error
}

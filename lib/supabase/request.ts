import { createClient } from "@supabase/supabase-js"
import { createClient as createCookieClient } from "./server"

/** Validate native bearer tokens with Supabase Auth; preserve web cookie sessions. */
export async function authenticatedRequest(request: Request) {
  const authorization = request.headers.get("authorization")
  if (authorization !== null) {
    const match = /^Bearer\s+(\S+)$/i.exec(authorization)
    if (!match) return { user: null, client: null }
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${match[1]}` } },
    })
    const { data, error } = await client.auth.getUser(match[1])
    return { user: error ? null : data.user, client }
  }
  const client = await createCookieClient()
  const { data, error } = await client.auth.getUser()
  return { user: error ? null : data.user, client }
}

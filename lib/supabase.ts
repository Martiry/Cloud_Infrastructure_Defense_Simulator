import "server-only"
import { createClient } from "@supabase/supabase-js"

// Server-only client. RLS blocks the anon key on every table, so route
// handlers use the service role key, which must never reach the browser.
export const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
)

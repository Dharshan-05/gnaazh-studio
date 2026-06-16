import { createClient } from "@supabase/supabase-js"
import { Database } from "@/types/database.types"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // If variables are missing during server-side build, we don't throw immediately 
  // to avoid build-time crashes, but we warn in console.
  if (typeof window !== "undefined") {
    console.warn("Supabase environment variables are missing.")
  }
}

export const supabase = createClient<Database>(
  supabaseUrl || "https://placeholder-project.supabase.co",
  supabaseAnonKey || "placeholder-anon-key"
)


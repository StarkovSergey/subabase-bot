import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2'
import type { Database } from '../../functions/database.types.ts'

let client: SupabaseClient<Database> | null = null

export const getSupabaseDbClient = (): SupabaseClient<Database> => {
  if (client) {
    return client
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SECRET_KEY')

  if (!supabaseUrl?.trim() || !supabaseServiceRoleKey?.trim()) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  }

  client = createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  return client
}

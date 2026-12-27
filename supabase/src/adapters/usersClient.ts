import type { Database } from '../../functions/database.types.ts'
import { getSupabaseDbClient } from './supabaseDbClient.ts'

export type UserUpsert = Database['public']['Tables']['users']['Insert']

export const usersClient = {
  async upsert(user: UserUpsert): Promise<void> {
    const { error } = await getSupabaseDbClient()
      .from('users')
      .upsert(user, { onConflict: 'id' })

    if (error) {
      throw new Error(error.message)
    }
  },
}

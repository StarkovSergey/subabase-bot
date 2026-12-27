import type { Database } from '../../functions/database.types.ts'
import { getSupabaseDbClient } from './supabaseDbClient.ts'

export type MessageLogInsert = Database['public']['Tables']['messages']['Insert']

export const messageLogClient = {
  async save(message: MessageLogInsert): Promise<'inserted' | 'duplicate'> {
    const { data, error } = await getSupabaseDbClient()
      .from('messages')
      .upsert(message, {
        onConflict: 'chat_id,telegram_message_id',
        ignoreDuplicates: true,
      })
      .select('id')

    if (error) {
      throw new Error(error.message)
    }

    return (data?.length ?? 0) > 0 ? 'inserted' : 'duplicate'
  },
}

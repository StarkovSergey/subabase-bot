import { getSupabaseDbClient } from './supabaseDbClient.ts'

// Не больше api.max_rows из config.jsonc: столько строк PostgREST отдаёт за запрос
const DIALOGS_BATCH_SIZE = 1000

export type ChatRole = 'user' | 'assistant'

export type ChatUser = {
  id: number
  firstName: string
  lastName: string | null
  username: string | null
}

export type Dialog = {
  chatId: number
  user: ChatUser | null
  lastMessage: {
    role: ChatRole
    text: string
    sentAt: Date
  }
}

export type ChatMessage = {
  id: number
  chatId: number
  role: ChatRole
  text: string
  sentAt: Date
  sender: ChatUser | null
}

type DialogUserColumns = {
  user_id: number | null
  user_first_name: string | null
  user_last_name: string | null
  user_username: string | null
}

const toDialogUser = (row: DialogUserColumns): ChatUser | null =>
  row.user_id === null || row.user_first_name === null
    ? null
    : {
      id: row.user_id,
      firstName: row.user_first_name,
      lastName: row.user_last_name,
      username: row.user_username,
    }

export const adminHistoryClient = {
  async listDialogs(): Promise<Dialog[]> {
    const dialogs: Dialog[] = []

    for (let from = 0;; from += DIALOGS_BATCH_SIZE) {
      const { data, error } = await getSupabaseDbClient()
        .from('admin_dialogs')
        .select('*')
        .order('last_message_sent_at', { ascending: false })
        .order('chat_id', { ascending: false })
        .range(from, from + DIALOGS_BATCH_SIZE - 1)

      if (error) {
        throw new Error(error.message)
      }

      dialogs.push(...data.map((row) => ({
        chatId: row.chat_id,
        user: toDialogUser(row),
        lastMessage: {
          role: row.last_message_role as ChatRole,
          text: row.last_message_text,
          sentAt: new Date(row.last_message_sent_at),
        },
      })))

      if (data.length < DIALOGS_BATCH_SIZE) {
        return dialogs
      }
    }
  },

  async findDialogUsers(chatIds: number[]): Promise<Map<number, ChatUser | null>> {
    if (chatIds.length === 0) {
      return new Map()
    }

    const { data, error } = await getSupabaseDbClient()
      .from('admin_dialogs')
      .select('chat_id, user_id, user_first_name, user_last_name, user_username')
      .in('chat_id', chatIds)

    if (error) {
      throw new Error(error.message)
    }

    return new Map(data.map((row) => [row.chat_id, toDialogUser(row)]))
  },

  async countMessages(chatId?: number): Promise<number> {
    let query = getSupabaseDbClient()
      .from('messages')
      .select('id', { count: 'exact', head: true })

    if (chatId !== undefined) {
      query = query.eq('chat_id', chatId)
    }

    const { count, error } = await query

    if (error || count === null) {
      throw new Error(error?.message || 'Failed to count messages')
    }

    return count
  },

  /** Сообщения от новых к старым, начиная с offset */
  async listNewestMessages({ chatId, offset, limit }: {
    chatId?: number
    offset: number
    limit: number
  }): Promise<ChatMessage[]> {
    let query = getSupabaseDbClient()
      .from('messages')
      .select('id, chat_id, role, text, sent_at, users(id, first_name, last_name, username)')
      .order('sent_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + limit - 1)

    if (chatId !== undefined) {
      query = query.eq('chat_id', chatId)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(error.message)
    }

    return data.map((row) => ({
      id: row.id,
      chatId: row.chat_id,
      role: row.role as ChatRole,
      text: row.text,
      sentAt: new Date(row.sent_at),
      sender: row.users && {
        id: row.users.id,
        firstName: row.users.first_name,
        lastName: row.users.last_name,
        username: row.users.username,
      },
    }))
  },
}

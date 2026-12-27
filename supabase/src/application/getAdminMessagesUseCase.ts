import { adminHistoryClient, type ChatMessage, type ChatUser } from '../adapters/adminHistoryClient.ts'
import { createApiError } from '../adapters/apiError.ts'

export const MESSAGES_PAGE_SIZE = 5

type GetAdminMessagesInput = {
  chatId?: number
  page: number
}

export type AdminMessagesPage = {
  messages: ChatMessage[]
  dialogUsers: Map<number, ChatUser | null>
  pagination: {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
  }
}

export const getAdminMessagesUseCase = {
  async execute({ chatId, page }: GetAdminMessagesInput): Promise<AdminMessagesPage> {
    const totalItems = await adminHistoryClient.countMessages(chatId)

    if (chatId !== undefined && totalItems === 0) {
      throw createApiError('CHAT_NOT_FOUND')
    }

    const offset = (page - 1) * MESSAGES_PAGE_SIZE

    // Страница за пределами журнала пуста; PostgREST на такой offset ответил бы ошибкой
    const newestFirst = offset < totalItems
      ? await adminHistoryClient.listNewestMessages({ chatId, offset, limit: MESSAGES_PAGE_SIZE })
      : []

    const dialogUsers = await adminHistoryClient.findDialogUsers([
      ...new Set(newestFirst.map((message) => message.chatId)),
    ])

    return {
      // Внутри страницы — от старых к новым, как в мессенджере
      messages: newestFirst.toReversed(),
      dialogUsers,
      pagination: {
        page,
        pageSize: MESSAGES_PAGE_SIZE,
        totalItems,
        totalPages: Math.ceil(totalItems / MESSAGES_PAGE_SIZE),
      },
    }
  },
}

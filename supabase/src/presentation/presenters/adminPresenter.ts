import type { ChatMessage, Dialog } from '../../adapters/adminHistoryClient.ts'
import type { AdminMessagesPage } from '../../application/getAdminMessagesUseCase.ts'

// Форма ответов описана в docs/api/admin-api.md

const toAuthor = ({ role, sender }: ChatMessage) =>
  role === 'assistant' ? { type: 'bot' } : { type: 'user', ...sender }

export const adminPresenter = {
  dialogs(dialogs: Dialog[]) {
    return {
      dialogs: dialogs.map(({ chatId, user, lastMessage }) => ({
        chatId,
        user,
        lastMessage: { ...lastMessage, sentAt: lastMessage.sentAt.toISOString() },
      })),
    }
  },

  messages({ messages, dialogUsers, pagination }: AdminMessagesPage) {
    return {
      messages: messages.map((message) => ({
        id: message.id,
        chatId: message.chatId,
        role: message.role,
        text: message.text,
        sentAt: message.sentAt.toISOString(),
        author: toAuthor(message),
        dialog: {
          chatId: message.chatId,
          user: dialogUsers.get(message.chatId) ?? null,
        },
      })),
      pagination,
    }
  },
}

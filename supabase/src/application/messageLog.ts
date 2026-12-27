import { messageLogClient } from '../adapters/messageLogClient.ts'
import type { TelegramIncomingMessage } from '../adapters/telegramApiClient.ts'
import { usersClient } from '../adapters/usersClient.ts'

const logSaveError = (error: unknown) => {
  console.error('Failed to save chat message', error)
}

export const rememberUserMessage = async (
  message: TelegramIncomingMessage,
): Promise<'inserted' | 'duplicate' | 'skipped' | 'failed'> => {
  if (typeof message.text !== 'string' || message.text.length === 0) {
    return 'skipped'
  }

  const userId = message.from?.id
  const firstName = message.from?.first_name?.trim()

  if (typeof userId !== 'number' || !firstName) {
    logSaveError(new Error('Incoming message is missing Telegram user id or first name'))
    return 'failed'
  }

  try {
    await usersClient.upsert({
      id: userId,
      first_name: firstName,
      last_name: message.from?.last_name ?? null,
      username: message.from?.username ?? null,
      updated_at: new Date().toISOString(),
    })

    return await messageLogClient.save({
      chat_id: message.chat.id,
      telegram_message_id: message.message_id,
      role: 'user',
      text: message.text,
      sent_at: new Date(message.date * 1000).toISOString(),
      user_id: userId,
    })
  } catch (error) {
    logSaveError(error)
    return 'failed'
  }
}

export const rememberAssistantMessage = async ({
  chatId,
  telegramMessageId,
  text,
  sentAt,
}: {
  chatId: number
  telegramMessageId: number
  text: string
  sentAt: Date
}): Promise<void> => {
  try {
    await messageLogClient.save({
      chat_id: chatId,
      telegram_message_id: telegramMessageId,
      role: 'assistant',
      text,
      sent_at: sentAt.toISOString(),
    })
  } catch (error) {
    logSaveError(error)
  }
}

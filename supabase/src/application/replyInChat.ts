import { telegramApiClient } from '../adapters/telegramApiClient.ts'
import { rememberAssistantMessage } from './messageLog.ts'

export const replyWithText = async (chatId: number, text: string): Promise<void> => {
  const sent = await telegramApiClient.sendMessage(chatId, text)

  await rememberAssistantMessage({
    chatId,
    telegramMessageId: sent.messageId,
    text,
    sentAt: sent.sentAt,
  })
}

export const replyWithPhoto = async (chatId: number, photoUrl: string): Promise<void> => {
  const sent = await telegramApiClient.sendPhoto(chatId, photoUrl)

  await rememberAssistantMessage({
    chatId,
    telegramMessageId: sent.messageId,
    text: `[фото] ${photoUrl}`,
    sentAt: sent.sentAt,
  })
}

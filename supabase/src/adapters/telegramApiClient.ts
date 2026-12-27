import { config } from '../config.ts'

export type TelegramUser = {
  id: number
  first_name?: string
  last_name?: string
  username?: string
}

export type TelegramIncomingMessage = {
  message_id: number
  date: number
  text?: string
  chat: { id: number }
  from?: TelegramUser
}

export type TelegramUpdate = {
  update_id: number
  message?: TelegramIncomingMessage
}

export type TelegramSentMessage = {
  messageId: number
  sentAt: Date
}

type TelegramGetUpdatesResponse = {
  result?: TelegramUpdate[]
}

type TelegramSendResponse = {
  ok?: boolean
  result?: {
    message_id?: number
    date?: number
  }
}

const parseSentMessage = (data: TelegramSendResponse | null, method: string): TelegramSentMessage => {
  const messageId = data?.result?.message_id
  const date = data?.result?.date

  if (!data?.ok || typeof messageId !== 'number' || typeof date !== 'number') {
    throw new Error(`Telegram ${method} returned an unexpected result`)
  }

  return { messageId, sentAt: new Date(date * 1000) }
}

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${config.telegramToken}`,

  async getUpdates(offset?: number): Promise<TelegramUpdate[]> {
    const url = new URL(this.baseUrl + '/getUpdates')
    if (offset) url.searchParams.set('offset', String(offset))

    const response = await fetch(url)
    const data: TelegramGetUpdatesResponse = await response.json()
    return data.result ?? []
  },

  async sendMessage(chatId: number, text: string): Promise<TelegramSentMessage> {
    const response = await fetch(this.baseUrl + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })

    if (!response.ok) {
      throw new Error(`Telegram sendMessage failed with status ${response.status}`)
    }

    const data: TelegramSendResponse | null = await response.json().catch(() => null)
    return parseSentMessage(data, 'sendMessage')
  },

  async sendPhoto(chatId: number, photoUrl: string): Promise<TelegramSentMessage> {
    const response = await fetch(this.baseUrl + '/sendPhoto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, photo: photoUrl }),
    })

    if (!response.ok) {
      throw new Error(`Telegram sendPhoto failed with status ${response.status}`)
    }

    const data: TelegramSendResponse | null = await response.json().catch(() => null)
    return parseSentMessage(data, 'sendPhoto')
  },

  async setWebhook(webhookUrl: string): Promise<unknown> {
    const response = await fetch(this.baseUrl + '/setWebhook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: config.webhookSecret,
      }),
    })

    return response.json()
  },
}

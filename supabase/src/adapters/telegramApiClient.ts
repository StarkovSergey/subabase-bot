import { config } from '../config.ts'

export type TelegramUpdate = {
  update_id: number
  message?: {
    message_id: number
    text?: string
    chat: { id: number }
    from?: { id: number; first_name?: string }
  }
}

type TelegramGetUpdatesResponse = {
  result?: TelegramUpdate[]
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

  async sendMessage(chatId: number, text: string): Promise<void> {
    const response = await fetch(this.baseUrl + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })

    if (!response.ok) {
      throw new Error(`Telegram sendMessage failed with status ${response.status}`)
    }
  },

  async sendPhoto(chatId: number, photoUrl: string): Promise<void> {
    const response = await fetch(this.baseUrl + '/sendPhoto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, photo: photoUrl }),
    })

    if (!response.ok) {
      throw new Error(`Telegram sendPhoto failed with status ${response.status}`)
    }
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

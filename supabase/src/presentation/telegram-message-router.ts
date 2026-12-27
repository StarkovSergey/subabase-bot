import { convertCurrencyUseCase } from '../application/convertCurrencyUseCase.ts'
import { defaultHelpUseCase } from '../application/defaultHelpUseCase.ts'
import { getCatUseCase } from '../application/getCatUseCase.ts'
import { getDogUseCase } from '../application/getDogUseCase.ts'
import { getJokeUseCase } from '../application/getJokeUseCase.ts'
import { getLotrQuoteUseCase } from '../application/getLotrQuoteUseCase.ts'
import { getWeatherUseCase } from '../application/getWeatherUseCase.ts'
import { startMessageUseCase } from '../application/startMessageUseCase.ts'
import type { TelegramUpdate } from '../adapters/telegramApiClient.ts'
import { rememberUserMessage } from '../application/messageLog.ts'

export const telegramMessageRouter = {
  async handleUpdate(update: TelegramUpdate): Promise<void> {
    const message = update.message

    if (!message) {
      return
    }

    const chatId = message.chat?.id

    if (chatId === undefined || chatId === null) {
      return
    }

    // FR-1.3: входящее текстовое сообщение запоминается до ответа
    const rememberResult = await rememberUserMessage(message)

    // Повторная доставка того же сообщения Telegram: в журнале оно уже есть, второй раз не отвечаем
    if (rememberResult === 'duplicate') {
      return
    }

    const text = typeof message.text === 'string' ? message.text.trim() : ''
    const [rawCommand = '', ...args] = text.split(/\s+/)
    const command = rawCommand.split('@')[0].toLowerCase()

    switch (command) {
      case '/start':
        await startMessageUseCase.execute({ chatId, firstName: message.from?.first_name })
        break
      case '/convert': {
        const [amount, fromCurrency, toCurrency] = args
        await convertCurrencyUseCase.execute({ chatId, amount, fromCurrency, toCurrency })
        break
      }
      case '/weather':
        await getWeatherUseCase.execute({ chatId, city: args.join(' ') })
        break
      case '/joke': {
        const [category, ...extraArguments] = args
        await getJokeUseCase.execute({ chatId, category, extraArguments })
        break
      }
      case '/dog':
        await getDogUseCase.execute({ chatId })
        break
      case '/lotr':
        await getLotrQuoteUseCase.execute({ chatId })
        break
      case '/cat':
        await getCatUseCase.execute({ chatId, text: args.join(' ') })
        break
      default:
        await defaultHelpUseCase.execute({ chatId })
    }
  },
}

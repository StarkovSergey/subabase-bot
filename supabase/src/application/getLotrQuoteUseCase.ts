import { theOneApiClient } from '../adapters/theOneApiClient.ts'
import { replyWithText } from './replyInChat.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getLotrQuotePresenter } from '../presentation/presenters/getLotrQuotePresenter.ts'

type GetLotrQuoteInput = {
  chatId: number
}

export const getLotrQuoteUseCase = {
  async execute({ chatId }: GetLotrQuoteInput): Promise<void> {
    try {
      const quote = await theOneApiClient.getRandomQuote()

      await replyWithText(chatId, getLotrQuotePresenter.quote(quote))
    } catch {
      await replyWithText(chatId, getLotrQuotePresenter.quoteUnavailable())
    }
  },
}

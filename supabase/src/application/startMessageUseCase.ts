import { telegramApiClient } from '../adapters/telegramApiClient.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { startPresenter } from '../presentation/presenters/startPresenter.ts'

type StartMessageInput = {
  chatId: number
  firstName?: string
}

export const startMessageUseCase = {
  async execute({ chatId, firstName }: StartMessageInput): Promise<void> {
    await telegramApiClient.sendMessage(chatId, startPresenter.greeting({ firstName }))
  },
}

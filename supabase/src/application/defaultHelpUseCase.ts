import { telegramApiClient } from '../adapters/telegramApiClient.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { defaultHelpPresenter } from '../presentation/presenters/defaultHelpPresenter.ts'

type DefaultHelpInput = {
  chatId: number
}

export const defaultHelpUseCase = {
  async execute({ chatId }: DefaultHelpInput): Promise<void> {
    await telegramApiClient.sendMessage(chatId, defaultHelpPresenter.help())
  },
}

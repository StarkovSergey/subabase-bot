import { replyWithText } from './replyInChat.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { defaultHelpPresenter } from '../presentation/presenters/defaultHelpPresenter.ts'

type DefaultHelpInput = {
  chatId: number
}

export const defaultHelpUseCase = {
  async execute({ chatId }: DefaultHelpInput): Promise<void> {
    await replyWithText(chatId, defaultHelpPresenter.help())
  },
}

import { replyWithText } from './replyInChat.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { startPresenter } from '../presentation/presenters/startPresenter.ts'

type StartMessageInput = {
  chatId: number
  firstName?: string
}

export const startMessageUseCase = {
  async execute({ chatId, firstName }: StartMessageInput): Promise<void> {
    await replyWithText(chatId, startPresenter.greeting({ firstName }))
  },
}

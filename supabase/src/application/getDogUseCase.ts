import { dogApiClient } from '../adapters/dogApiClient.ts'
import { telegramApiClient } from '../adapters/telegramApiClient.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getDogPresenter } from '../presentation/presenters/getDogPresenter.ts'

type GetDogInput = {
  chatId: number
}

export const getDogUseCase = {
  async execute({ chatId }: GetDogInput): Promise<void> {
    let photoUrl: string

    try {
      photoUrl = await dogApiClient.getRandomPhotoUrl()
    } catch {
      await telegramApiClient.sendMessage(chatId, getDogPresenter.dogUnavailable())
      return
    }

    try {
      await telegramApiClient.sendPhoto(chatId, photoUrl)
    } catch {
      await telegramApiClient.sendMessage(chatId, getDogPresenter.photoSendFailed())
    }
  },
}

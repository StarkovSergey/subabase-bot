import { dogApiClient } from '../adapters/dogApiClient.ts'
import { replyWithPhoto, replyWithText } from './replyInChat.ts'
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
      await replyWithText(chatId, getDogPresenter.dogUnavailable())
      return
    }

    try {
      await replyWithPhoto(chatId, photoUrl)
    } catch {
      await replyWithText(chatId, getDogPresenter.photoSendFailed())
    }
  },
}

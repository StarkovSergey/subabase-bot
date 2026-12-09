import { isApiError } from '../adapters/apiError.ts'
import { cataasApiClient } from '../adapters/cataasApiClient.ts'
import { telegramApiClient } from '../adapters/telegramApiClient.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getCatPresenter } from '../presentation/presenters/getCatPresenter.ts'

// FR-2.3: сервис принимает надпись не длиннее 200 символов в закодированном виде,
// русская буква занимает 6 — 30 символов заведомо проходят для русского и английского текста
const MAX_TEXT_LENGTH = 30

type GetCatInput = {
  chatId: number
  text?: string
}

export const getCatUseCase = {
  async execute({ chatId, text }: GetCatInput): Promise<void> {
    // Текст необязателен: без него приходит котик без надписи
    const catText = text?.trim() ?? ''
    const hasText = catText.length > 0

    // Считаем символы, а не UTF-16 единицы, чтобы эмодзи не считались за два
    if ([...catText].length > MAX_TEXT_LENGTH) {
      await telegramApiClient.sendMessage(chatId, getCatPresenter.textTooLong({ maxLength: MAX_TEXT_LENGTH }))
      return
    }

    let photoUrl: string

    try {
      photoUrl = hasText
        ? await cataasApiClient.getCatWithTextPhotoUrl(catText)
        : await cataasApiClient.getRandomCatPhotoUrl()
    } catch (error) {
      const message = isApiError(error, 'textRejected')
        ? getCatPresenter.textRejected()
        : getCatPresenter.catUnavailable()

      await telegramApiClient.sendMessage(chatId, message)
      return
    }

    try {
      await telegramApiClient.sendPhoto(chatId, photoUrl)
    } catch {
      await telegramApiClient.sendMessage(chatId, getCatPresenter.photoSendFailed())
    }
  },
}

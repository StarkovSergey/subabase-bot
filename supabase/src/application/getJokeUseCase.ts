import { isApiError } from '../adapters/apiError.ts'
import { jokeApiClient } from '../adapters/jokeApiClient.ts'
import { replyWithText } from './replyInChat.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getJokePresenter } from '../presentation/presenters/getJokePresenter.ts'

type GetJokeInput = {
  chatId: number
  category?: string
  extraArguments?: string[]
}

export const getJokeUseCase = {
  async execute({ chatId, category, extraArguments = [] }: GetJokeInput): Promise<void> {
    if (extraArguments.length > 0) {
      await replyWithText(chatId, getJokePresenter.invalidRequest())
      return
    }

    try {
      const joke = await jokeApiClient.getJoke(category)

      await replyWithText(chatId, getJokePresenter.joke(joke))
    } catch (error) {
      if (isApiError(error, 'categoryNotFound')) {
        const categories = await getCategoriesOrNull()

        await replyWithText(chatId, getJokePresenter.categoryNotFound({ category, categories }))
        return
      }

      await replyWithText(chatId, getJokePresenter.jokeUnavailable())
    }
  },
}

// FR-2.6: категории, в которых нет безопасных шуток, в список для пользователя не попадают
const EXCLUDED_CATEGORIES = new Set(['dark'])

// Ошибка получения списка не должна ломать ответ «нет шуток»: отвечаем без списка
const getCategoriesOrNull = async (): Promise<string[] | null> => {
  try {
    const categories = await jokeApiClient.getCategories()
    const shownCategories = categories.filter((category) => !EXCLUDED_CATEGORIES.has(category.toLowerCase()))

    return shownCategories.length > 0 ? shownCategories : null
  } catch {
    return null
  }
}

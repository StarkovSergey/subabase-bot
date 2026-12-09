import type { Joke } from '../../adapters/jokeApiClient.ts'

const FORMAT_HINT = `Формат: /joke или /joke <категория>
Например: /joke programming`

type CategoryNotFoundParams = {
  category?: string
  categories?: string[] | null
}

export const getJokePresenter = {
  joke(joke: Joke): string {
    if (joke.type === 'twopart') {
      return `😄 ${joke.setup}\n\n${joke.delivery}`
    }

    return `😄 ${joke.joke}`
  },

  invalidRequest(): string {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`
  },

  categoryNotFound({ category, categories }: CategoryNotFoundParams): string {
    const categoriesLine = categories?.length ? `Категории сервиса: ${categories.join(', ')}\n` : ''

    return `❌ Не нашёл шуток в категории «${category}».\n${categoriesLine}${FORMAT_HINT}`
  },

  jokeUnavailable(): string {
    return '⚠️ Сервис шуток сейчас недоступен, попробуй позже.'
  },
}

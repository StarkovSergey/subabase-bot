import { createApiError } from './apiError.ts'

const ANY_CATEGORY = 'Any'
const NO_MATCHING_JOKE_ERROR_CODE = 106
const REQUEST_TIMEOUT_MS = 5000

export type Joke =
  | { type: 'single'; joke: string }
  | { type: 'twopart'; setup: string; delivery: string }

type JokeApiResponse = {
  error?: unknown
  code?: unknown
  type?: unknown
  joke?: unknown
  setup?: unknown
  delivery?: unknown
}

type CategoriesResponse = {
  error?: unknown
  categories?: unknown
}

export type JokeApiErrorCode = 'serviceUnavailable' | 'categoryNotFound'

const isNonEmptyString = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

export const jokeApiClient = {
  baseUrl: 'https://v2.jokeapi.dev',

  async getJoke(category?: string): Promise<Joke> {
    // Безопасный режим — флаг без значения: JokeAPI игнорирует `?safe-mode=`, поэтому searchParams не подходит
    const url = new URL(`/joke/${encodeURIComponent(category || ANY_CATEGORY)}?safe-mode`, this.baseUrl)

    let response: Response

    try {
      response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    } catch (cause) {
      throw createApiError<JokeApiErrorCode>('serviceUnavailable', { cause })
    }

    const data: JokeApiResponse | null = await response.json().catch(() => null)

    if (data?.error === true) {
      // Неизвестная категория и категория без безопасных шуток — один и тот же ответ сервиса
      if (data.code === NO_MATCHING_JOKE_ERROR_CODE) {
        throw createApiError<JokeApiErrorCode>('categoryNotFound', { status: response.status, responseData: data })
      }

      throw createApiError<JokeApiErrorCode>('serviceUnavailable', { status: response.status, responseData: data })
    }

    if (!response.ok) {
      throw createApiError<JokeApiErrorCode>('serviceUnavailable', { status: response.status, responseData: data })
    }

    if (data?.type === 'single' && isNonEmptyString(data.joke)) {
      return { type: 'single', joke: data.joke }
    }

    if (data?.type === 'twopart' && isNonEmptyString(data.setup) && isNonEmptyString(data.delivery)) {
      return { type: 'twopart', setup: data.setup, delivery: data.delivery }
    }

    throw createApiError<JokeApiErrorCode>('serviceUnavailable', { status: response.status, responseData: data })
  },

  async getCategories(): Promise<string[]> {
    let response: Response

    try {
      response = await fetch(new URL('/categories', this.baseUrl), {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (cause) {
      throw createApiError<JokeApiErrorCode>('serviceUnavailable', { cause })
    }

    const data: CategoriesResponse | null = await response.json().catch(() => null)
    const categories = data?.categories

    if (
      !response.ok ||
      data?.error === true ||
      !Array.isArray(categories) ||
      categories.length === 0 ||
      !categories.every(isNonEmptyString)
    ) {
      throw createApiError<JokeApiErrorCode>('serviceUnavailable', { status: response.status, responseData: data })
    }

    return categories
  },
}

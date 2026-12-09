import { createApiError } from './apiError.ts'

const REQUEST_TIMEOUT_MS = 5000
const TEXT_REJECTED_STATUS = 400

type CataasResponse = {
  url?: unknown
}

export type CataasErrorCode = 'serviceUnavailable' | 'textRejected'

export const cataasApiClient = {
  baseUrl: 'https://cataas.com',

  // Случайный котик без надписи: GET /cat?json=true
  async getRandomCatPhotoUrl(): Promise<string> {
    return this.requestPhotoUrl('/cat')
  },

  // Случайный котик с надписью: GET /cat/says/<текст>?json=true
  async getCatWithTextPhotoUrl(text: string): Promise<string> {
    // Текст пользователя кодируем целиком: «/», «?», «#» не должны менять путь и параметры запроса
    return this.requestPhotoUrl(`/cat/says/${encodeURIComponent(text)}`)
  },

  async requestPhotoUrl(path: string): Promise<string> {
    const url = new URL(path, this.baseUrl)
    url.searchParams.set('json', 'true')

    let response: Response

    try {
      response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    } catch (cause) {
      throw createApiError<CataasErrorCode>('serviceUnavailable', { cause })
    }

    const data: CataasResponse | null = await response.json().catch(() => null)

    // Сервис отвечает 400, если закодированный текст не поместился в лимит (эмодзи и т.п.)
    if (response.status === TEXT_REJECTED_STATUS) {
      throw createApiError<CataasErrorCode>('textRejected', { status: response.status, responseData: data })
    }

    if (!response.ok || typeof data?.url !== 'string' || !data.url.startsWith(this.baseUrl + '/')) {
      throw createApiError<CataasErrorCode>('serviceUnavailable', { status: response.status, responseData: data })
    }

    return data.url
  },
}

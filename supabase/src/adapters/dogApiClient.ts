import { createApiError } from './apiError.ts'

const SUCCESS_STATUS = 'success'
const REQUEST_TIMEOUT_MS = 5000

type DogApiResponse = {
  status?: unknown
  message?: unknown
}

export type DogApiErrorCode = 'serviceUnavailable'

export const dogApiClient = {
  baseUrl: 'https://dog.ceo/api',

  async getRandomPhotoUrl(): Promise<string> {
    let response: Response

    try {
      response = await fetch(this.baseUrl + '/breeds/image/random', {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (cause) {
      throw createApiError<DogApiErrorCode>('serviceUnavailable', { cause })
    }

    const data: DogApiResponse | null = await response.json().catch(() => null)

    if (
      !response.ok ||
      data?.status !== SUCCESS_STATUS ||
      typeof data.message !== 'string' ||
      !data.message.trim()
    ) {
      throw createApiError<DogApiErrorCode>('serviceUnavailable', { status: response.status, responseData: data })
    }

    return data.message
  },
}

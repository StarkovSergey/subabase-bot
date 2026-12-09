import { config } from '../config.ts'
import { createApiError } from './apiError.ts'

const REQUEST_TIMEOUT_MS = 5000

type TheOneApiQuoteResponse = {
  dialog?: unknown
}

export type TheOneApiErrorCode = 'serviceUnavailable'

export const theOneApiClient = {
  baseUrl: 'https://the-one-api.dev/v2',

  async getRandomQuote(): Promise<string> {
    let response: Response

    try {
      response = await fetch(this.baseUrl + '/quotes/random/', {
        headers: { Authorization: `Bearer ${config.theOneApiToken}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (cause) {
      throw createApiError<TheOneApiErrorCode>('serviceUnavailable', { cause })
    }

    const data: TheOneApiQuoteResponse | null = await response.json().catch(() => null)

    if (!response.ok || typeof data?.dialog !== 'string' || !data.dialog.trim()) {
      throw createApiError<TheOneApiErrorCode>('serviceUnavailable', { status: response.status, responseData: data })
    }

    return data.dialog.trim()
  },
}

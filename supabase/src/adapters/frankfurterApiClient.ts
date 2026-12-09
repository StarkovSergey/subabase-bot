import { createApiError } from './apiError.ts'

export type FrankfurterRate = {
  date: string
  rate: number
}

type FrankfurterErrorResponse = {
  message?: string
}

export type FrankfurterErrorCode = 'serviceUnavailable' | 'unknownCurrency'

export type UnknownCurrencyErrorDetails = {
  currency?: string
}

export const frankfurterApiClient = {
  baseUrl: 'https://api.frankfurter.dev',

  async getRate(fromCurrency: string, toCurrency: string): Promise<FrankfurterRate> {
    let response: Response

    try {
      response = await fetch(`${this.baseUrl}/v2/rate/${fromCurrency}/${toCurrency}`)
    } catch {
      throw createApiError<FrankfurterErrorCode>('serviceUnavailable')
    }

    if (response.status === 422) {
      const data: FrankfurterErrorResponse = await response.json().catch(() => ({}))
      const currency = data.message?.match(/invalid currency:\s*([A-Z]+)/i)?.[1]?.toUpperCase()

      throw createApiError<FrankfurterErrorCode, UnknownCurrencyErrorDetails>('unknownCurrency', { currency })
    }

    if (!response.ok) {
      throw createApiError<FrankfurterErrorCode>('serviceUnavailable')
    }

    const data: Partial<FrankfurterRate> | null = await response.json().catch(() => null)

    if (!data?.date || typeof data.rate !== 'number' || !Number.isFinite(data.rate)) {
      throw createApiError<FrankfurterErrorCode>('serviceUnavailable')
    }

    return { ...data, date: data.date, rate: data.rate }
  },
}

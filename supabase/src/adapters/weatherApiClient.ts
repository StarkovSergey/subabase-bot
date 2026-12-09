import { config } from '../config.ts'
import { createApiError } from './apiError.ts'

const LOCATION_NOT_FOUND_ERROR_CODE = 1006

export type Weather = {
  location: {
    name: string
    country: string
    localtime: string
  }
  current: {
    condition: { text: string }
    temp_c: number
    feelslike_c: number
    wind_kph: number
    humidity: number
  }
}

type WeatherApiResponse = {
  location?: Partial<Weather['location']>
  current?: Partial<Omit<Weather['current'], 'condition'>> & { condition?: Partial<Weather['current']['condition']> }
  error?: { code?: number }
}

export type WeatherApiErrorCode = 'serviceUnavailable' | 'cityNotFound'

const isWeather = (data: WeatherApiResponse | null): data is WeatherApiResponse & Weather => {
  const { location, current } = data ?? {}

  return Boolean(
    location?.name &&
      location.country &&
      location.localtime &&
      current?.condition?.text &&
      Number.isFinite(current.temp_c) &&
      Number.isFinite(current.feelslike_c) &&
      Number.isFinite(current.wind_kph) &&
      Number.isFinite(current.humidity),
  )
}

export const weatherApiClient = {
  baseUrl: 'https://api.weatherapi.com',

  async getCurrentWeather(city: string): Promise<Weather> {
    const url = new URL('/v1/current.json', this.baseUrl)
    url.searchParams.set('key', config.weatherApiKey)
    url.searchParams.set('q', city)
    url.searchParams.set('lang', 'ru')

    let response: Response

    try {
      response = await fetch(url)
    } catch {
      throw createApiError<WeatherApiErrorCode>('serviceUnavailable')
    }

    const data: WeatherApiResponse | null = await response.json().catch(() => null)

    if (response.status === 400 && data?.error?.code === LOCATION_NOT_FOUND_ERROR_CODE) {
      throw createApiError<WeatherApiErrorCode>('cityNotFound')
    }

    if (!response.ok || !isWeather(data)) {
      throw createApiError<WeatherApiErrorCode>('serviceUnavailable')
    }

    const { location, current } = data

    return { location, current }
  },
}

import { isApiError } from '../adapters/apiError.ts'
import { weatherApiClient } from '../adapters/weatherApiClient.ts'
import { replyWithText } from './replyInChat.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getWeatherPresenter } from '../presentation/presenters/getWeatherPresenter.ts'

type GetWeatherInput = {
  chatId: number
  city?: string
}

export const getWeatherUseCase = {
  async execute({ chatId, city }: GetWeatherInput): Promise<void> {
    if (!city?.trim()) {
      await replyWithText(chatId, getWeatherPresenter.cityNotSpecified())
      return
    }

    try {
      const weather = await weatherApiClient.getCurrentWeather(city)

      await replyWithText(chatId, getWeatherPresenter.weather(weather))
    } catch (error) {
      if (isApiError(error, 'cityNotFound')) {
        await replyWithText(chatId, getWeatherPresenter.cityNotFound(city))
        return
      }

      await replyWithText(chatId, getWeatherPresenter.weatherUnavailable())
    }
  },
}

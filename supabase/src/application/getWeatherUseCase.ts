import { isApiError } from '../adapters/apiError.ts'
import { telegramApiClient } from '../adapters/telegramApiClient.ts'
import { weatherApiClient } from '../adapters/weatherApiClient.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { getWeatherPresenter } from '../presentation/presenters/getWeatherPresenter.ts'

type GetWeatherInput = {
  chatId: number
  city?: string
}

export const getWeatherUseCase = {
  async execute({ chatId, city }: GetWeatherInput): Promise<void> {
    if (!city?.trim()) {
      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.cityNotSpecified())
      return
    }

    try {
      const weather = await weatherApiClient.getCurrentWeather(city)

      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.weather(weather))
    } catch (error) {
      if (isApiError(error, 'cityNotFound')) {
        await telegramApiClient.sendMessage(chatId, getWeatherPresenter.cityNotFound(city))
        return
      }

      await telegramApiClient.sendMessage(chatId, getWeatherPresenter.weatherUnavailable())
    }
  },
}

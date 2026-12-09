import type { Weather } from '../../adapters/weatherApiClient.ts'

const FORMAT_HINT = `Формат: /weather <город>
Например: /weather Минск`

export const getWeatherPresenter = {
  weather({ location, current }: Weather): string {
    return `🌤 ${location.name}, ${location.country} (${location.localtime})
${current.condition.text}, ${current.temp_c}°C (ощущается как ${current.feelslike_c}°C)
Ветер ${current.wind_kph} км/ч, влажность ${current.humidity}%`
  },

  cityNotSpecified(): string {
    return `🤔 Не указан город.\n${FORMAT_HINT}`
  },

  cityNotFound(city: string): string {
    return `❌ Не нашёл город «${city}».\n${FORMAT_HINT}`
  },

  weatherUnavailable(): string {
    return '⚠️ Сервис погоды сейчас недоступен, попробуй позже.'
  },
}

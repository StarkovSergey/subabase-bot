const FORMAT_HINT = `Формат: /convert <сумма> <из валюты> <в валюту>
Например: /convert 100 USD EUR`

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 4,
})

const rateFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 10,
})

type ConvertedParams = {
  amount: number
  fromCurrency: string
  toCurrency: string
  convertedAmount: number
  rate: number
  date: string
}

export const convertCurrencyPresenter = {
  converted({ amount, fromCurrency, toCurrency, convertedAmount, rate, date }: ConvertedParams): string {
    return `💱 ${numberFormatter.format(amount)} ${fromCurrency} = ${numberFormatter.format(convertedAmount)} ${toCurrency}
Курс на ${date}: 1 ${fromCurrency} = ${rateFormatter.format(rate)} ${toCurrency}`
  },

  invalidRequest(): string {
    return `🤔 Не понял запрос.\n${FORMAT_HINT}`
  },

  unknownCurrency(currency: string): string {
    return `❌ Не знаю такую валюту (${currency}).\n${FORMAT_HINT}`
  },

  ratesUnavailable(): string {
    return '⚠️ Сервис курсов сейчас недоступен, попробуй позже.'
  },
}

import { isApiError } from '../adapters/apiError.ts'
import { frankfurterApiClient, type UnknownCurrencyErrorDetails } from '../adapters/frankfurterApiClient.ts'
import { telegramApiClient } from '../adapters/telegramApiClient.ts'
// Временная зависимость application → presentation, см. AGENTS.md («Переходный этап»)
import { convertCurrencyPresenter } from '../presentation/presenters/convertCurrencyPresenter.ts'

type RawConvertRequest = {
  amount?: string
  fromCurrency?: string
  toCurrency?: string
}

type ConvertRequest = {
  amount: number
  fromCurrency: string
  toCurrency: string
}

type ConvertCurrencyInput = RawConvertRequest & {
  chatId: number
}

const parseRequest = ({ amount, fromCurrency, toCurrency }: RawConvertRequest): ConvertRequest | null => {
  if (amount === undefined || fromCurrency === undefined || toCurrency === undefined) {
    return null
  }

  const parsedAmount = Number(amount.replace(',', '.'))

  if (
    !/^\d+(?:[.,]\d+)?$/.test(amount) ||
    !Number.isFinite(parsedAmount) ||
    parsedAmount <= 0 ||
    !/^[a-z]{3}$/i.test(fromCurrency) ||
    !/^[a-z]{3}$/i.test(toCurrency)
  ) {
    return null
  }

  return {
    amount: parsedAmount,
    fromCurrency: fromCurrency.toUpperCase(),
    toCurrency: toCurrency.toUpperCase(),
  }
}

export const convertCurrencyUseCase = {
  async execute({
    chatId,
    amount: rawAmount,
    fromCurrency: rawFromCurrency,
    toCurrency: rawToCurrency,
  }: ConvertCurrencyInput): Promise<void> {
    const request = parseRequest({ amount: rawAmount, fromCurrency: rawFromCurrency, toCurrency: rawToCurrency })

    if (!request) {
      await telegramApiClient.sendMessage(chatId, convertCurrencyPresenter.invalidRequest())
      return
    }

    const { amount, fromCurrency, toCurrency } = request

    try {
      const { date, rate } = await frankfurterApiClient.getRate(fromCurrency, toCurrency)
      const reply = convertCurrencyPresenter.converted({
        amount,
        fromCurrency,
        toCurrency,
        convertedAmount: amount * rate,
        rate,
        date,
      })

      await telegramApiClient.sendMessage(chatId, reply)
    } catch (error) {
      if (isApiError<'unknownCurrency', UnknownCurrencyErrorDetails>(error, 'unknownCurrency')) {
        const currency = error.currency ?? `${fromCurrency}/${toCurrency}`
        await telegramApiClient.sendMessage(chatId, convertCurrencyPresenter.unknownCurrency(currency))
        return
      }

      await telegramApiClient.sendMessage(chatId, convertCurrencyPresenter.ratesUnavailable())
    }
  },
}

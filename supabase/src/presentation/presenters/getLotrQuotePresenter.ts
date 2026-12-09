export const getLotrQuotePresenter = {
  quote(quote: string): string {
    return `🧙 «${quote}»`
  },

  quoteUnavailable(): string {
    return '⚠️ Сервис с цитатами сейчас недоступен, попробуй позже.'
  },
}

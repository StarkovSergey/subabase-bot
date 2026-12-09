const FORMAT_HINT = `Формат: /cat или /cat <текст>
Например: /cat Привет`

type TextTooLongParams = {
  maxLength: number
}

export const getCatPresenter = {
  textTooLong({ maxLength }: TextTooLongParams): string {
    return `❌ Текст слишком длинный: не больше ${maxLength} символов.\n${FORMAT_HINT}`
  },

  textRejected(): string {
    return '❌ Сервис не принял этот текст, попробуй покороче и без необычных символов.'
  },

  catUnavailable(): string {
    return '⚠️ Сервис с котиками сейчас недоступен, попробуй позже.'
  },

  photoSendFailed(): string {
    return '⚠️ Не получилось отправить котика, попробуй ещё раз.'
  },
}

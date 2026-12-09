export const getDogPresenter = {
  dogUnavailable(): string {
    return '⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.'
  },

  photoSendFailed(): string {
    return '⚠️ Не получилось отправить фото, попробуй ещё раз.'
  },
}

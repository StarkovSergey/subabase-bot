type GreetingParams = {
  firstName?: string
}

export const startPresenter = {
  greeting({ firstName }: GreetingParams): string {
    const name = firstName?.trim()
    const hello = name ? `👋 Привет, ${name}!` : '👋 Привет!'

    return `
    ${hello} Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак, цитаты из «Властелина колец» и котиков.
✨
Попробуй, например:
/convert 100 USD EUR
/weather Минск
/joke programming
/dog
/lotr
/cat Привет`
  },
}

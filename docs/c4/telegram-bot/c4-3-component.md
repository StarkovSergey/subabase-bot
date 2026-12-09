# C4 Level 3 — Component (Bot Backend)

Компоненты внутри единственного контейнера по трёхслойной архитектуре: presentation → application → adapters.

Диаграммы по отдельным use case:

- [Приветствие (`/start`)](c4-3-component-start.md)
- [Конвертация валют (`/convert`)](c4-3-component-convert-currency.md)
- [Погода в городе (`/weather`)](c4-3-component-get-weather.md)
- [Шутка (`/joke`)](c4-3-component-joke.md)
- [Фото собаки (`/dog`)](c4-3-component-dog.md)
- [Цитата из «Властелина колец» (`/lotr`)](c4-3-component-lotr.md)
- [Котик, с надписью или без (`/cat`)](c4-3-component-cat.md)
- [Подсказка по умолчанию](c4-3-component-default-help.md)

> **Переходный этап.** Тексты ответов формируют presenters в Presentation, а use cases в Application импортируют их напрямую (связи `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Bot Backend

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Bot Backend") {
    Boundary(presentation, "Presentation", "Module") {
        Component(http_app, "Http App", "Hono App", "Корневое HTTP-приложение: GET /health, монтирует webhook-роуты и обрабатывает 404")
        Component(webhook_router, "Telegram Webhook Router", "Hono Router", "Проверяет секрет webhook и передаёт Update в message router")
        Component(message_router, "Telegram Message Router", "JavaScript Module", "Определяет команду по тексту сообщения и направляет в use case")
        Component(start_presenter, "Start Presenter", "JavaScript Module", "Формирует текст приветствия")
        Component(convert_presenter, "Convert Currency Presenter", "JavaScript Module", "Формирует тексты ответов конвертации и форматирует числа")
        Component(weather_presenter, "Get Weather Presenter", "JavaScript Module", "Формирует тексты ответов о погоде")
        Component(joke_presenter, "Get Joke Presenter", "JavaScript Module", "Формирует тексты ответов с шуткой")
        Component(dog_presenter, "Get Dog Presenter", "JavaScript Module", "Формирует тексты ошибок: сервис фото недоступен, не удалось отправить фото")
        Component(lotr_presenter, "Get Lotr Quote Presenter", "JavaScript Module", "Формирует тексты ответов: цитата в кавычках, сервис цитат недоступен")
        Component(cat_presenter, "Get Cat Presenter", "JavaScript Module", "Формирует тексты ошибок: слишком длинный текст, текст не принят, сервис недоступен, не удалось отправить")
        Component(help_presenter, "Default Help Presenter", "JavaScript Module", "Формирует текст со списком команд")
    }

    Boundary(application, "Application", "Module") {
        Component(start_uc, "Start Message Use Case", "JavaScript Module", "Выбирает приветствие и отправляет его")
        Component(convert_uc, "Convert Currency Use Case", "JavaScript Module", "Валидирует /convert, считает сумму по курсу, выбирает ответ и отправляет")
        Component(weather_uc, "Get Weather Use Case", "JavaScript Module", "Валидирует /weather, получает погоду, выбирает ответ и отправляет")
        Component(joke_uc, "Get Joke Use Case", "JavaScript Module", "Валидирует /joke, получает шутку (или список категорий без Dark, если шуток нет), выбирает ответ и отправляет")
        Component(dog_uc, "Get Dog Use Case", "JavaScript Module", "Получает адрес случайного фото, отправляет фото в чат; при ошибке сервиса или отправки выбирает текст ответа и отправляет его")
        Component(lotr_uc, "Get Lotr Quote Use Case", "JavaScript Module", "Получает случайную цитату, выбирает ответ (цитата или сервис недоступен) и отправляет")
        Component(cat_uc, "Get Cat Use Case", "JavaScript Module", "Валидирует длину текста /cat (если он есть, не длиннее 30 символов), получает адрес картинки (с надписью или без), отправляет фото; при ошибке выбирает текст ответа и отправляет его")
        Component(default_uc, "Default Help Use Case", "JavaScript Module", "Выбирает подсказку со списком команд и отправляет её")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(telegram_client, "Telegram API Client", "JavaScript Module", "Вызовы Bot API: sendMessage, sendPhoto, setWebhook")
        Component(frankfurter_client, "Frankfurter API Client", "JavaScript Module", "Запрос курса одной валюты к другой")
        Component(weather_client, "Weather API Client", "JavaScript Module", "Запрос текущей погоды по городу")
        Component(joke_client, "Joke API Client", "JavaScript Module", "Запрос случайной безопасной шутки, при желании из категории, и списка категорий")
        Component(dog_client, "Dog API Client", "JavaScript Module", "Запрос адреса случайного фото собаки")
        Component(the_one_client, "The One API Client", "JavaScript Module", "Запрос случайной цитаты с Bearer-токеном из конфигурации")
        Component(cataas_client, "CATAAS API Client", "JavaScript Module", "Два метода: адрес картинки со случайным котиком без надписи и с надписью")
    }
}

Boundary(external_apis, "External APIs") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
    System_Ext(jokeapi, "JokeAPI", "API шуток")
    System_Ext(dogceo, "Dog CEO", "API фото собак")
    System_Ext(theoneapi, "The One API", "API цитат из «Властелина колец»")
    System_Ext(cataas, "CATAAS", "API картинок с котиками и надписью")
}

UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /telegram/webhook", "HTTPS")
Rel(http_app, webhook_router, "монтирует /telegram")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, start_uc, "команда /start")
Rel(message_router, convert_uc, "команда /convert")
Rel(message_router, weather_uc, "команда /weather")
Rel(message_router, joke_uc, "команда /joke")
Rel(message_router, dog_uc, "команда /dog")
Rel(message_router, lotr_uc, "команда /lotr")
Rel(message_router, cat_uc, "команда /cat, текст надписи (необязателен)")
Rel(message_router, default_uc, "прочие сообщения")

Rel(start_uc, start_presenter, "тексты ответа (временная зависимость)")
Rel(convert_uc, convert_presenter, "тексты ответа (временная зависимость)")
Rel(weather_uc, weather_presenter, "тексты ответа (временная зависимость)")
Rel(joke_uc, joke_presenter, "тексты ответа (временная зависимость)")
Rel(dog_uc, dog_presenter, "тексты ответа (временная зависимость)")
Rel(lotr_uc, lotr_presenter, "тексты ответа (временная зависимость)")
Rel(cat_uc, cat_presenter, "тексты ответа (временная зависимость)")
Rel(default_uc, help_presenter, "тексты ответа (временная зависимость)")

Rel(start_uc, telegram_client, "sendMessage")
Rel(convert_uc, frankfurter_client, "получить курс")
Rel(convert_uc, telegram_client, "sendMessage")
Rel(weather_uc, weather_client, "получить погоду")
Rel(weather_uc, telegram_client, "sendMessage")
Rel(joke_uc, joke_client, "получить шутку, список категорий")
Rel(joke_uc, telegram_client, "sendMessage")
Rel(dog_uc, dog_client, "получить адрес фото")
Rel(dog_uc, telegram_client, "sendPhoto, sendMessage")
Rel(lotr_uc, the_one_client, "получить цитату")
Rel(lotr_uc, telegram_client, "sendMessage")
Rel(cat_uc, cataas_client, "котик без надписи или с надписью (выбор по наличию текста)")
Rel(cat_uc, telegram_client, "sendPhoto, sendMessage")
Rel(default_uc, telegram_client, "sendMessage")

Rel(telegram_client, telegram, "Bot API", "HTTPS")
Rel(frankfurter_client, frankfurter, "GET /v2/rate", "HTTPS")
Rel(weather_client, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(joke_client, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(dog_client, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(the_one_client, theoneapi, "GET /v2/quotes/random/", "HTTPS")
Rel(cataas_client, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")
```

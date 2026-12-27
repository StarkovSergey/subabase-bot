# C4 Level 3 — Component (Telegram Webhook Function)

Компоненты контейнера `telegram-webhook` (Supabase Edge Function, Deno) по трёхслойной архитектуре: presentation → application → adapters. Точка входа — `supabase/functions/telegram-webhook/index.ts`, остальной код лежит в `supabase/src`. Telegram API Client и конфигурация (`supabase/src/config.ts`) общие с функцией `set-webhook`, а Supabase DB Client — с [Admin API](../admin-api/c4-3-component-admin-api.md).

**Журнал переписки.** Router запоминает входящее сообщение до ответа и не отвечает на повторную доставку. Все use cases отвечают через Reply In Chat: он отправляет сообщение и сохраняет ответ. Сбой сохранения пишется в лог и не мешает ответу.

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
title Component Diagram — Telegram Webhook Function

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Запоминает входящее, определяет команду и направляет в use case")
        Component(start_presenter, "Start Presenter", "TypeScript Module", "Формирует текст приветствия")
        Component(convert_presenter, "Convert Currency Presenter", "TypeScript Module", "Формирует тексты ответов конвертации и форматирует числа")
        Component(weather_presenter, "Get Weather Presenter", "TypeScript Module", "Формирует тексты ответов о погоде")
        Component(joke_presenter, "Get Joke Presenter", "TypeScript Module", "Формирует тексты ответов с шуткой")
        Component(dog_presenter, "Get Dog Presenter", "TypeScript Module", "Формирует тексты ошибок: сервис фото недоступен, не удалось отправить фото")
        Component(lotr_presenter, "Get Lotr Quote Presenter", "TypeScript Module", "Формирует тексты ответов: цитата в кавычках, сервис цитат недоступен")
        Component(cat_presenter, "Get Cat Presenter", "TypeScript Module", "Формирует тексты ошибок: слишком длинный текст, текст не принят, сервис недоступен, не удалось отправить")
        Component(help_presenter, "Default Help Presenter", "TypeScript Module", "Формирует текст со списком команд")
    }

    Boundary(application, "Application", "Module") {
        Component(start_uc, "Start Message Use Case", "TypeScript Module", "Выбирает приветствие и отправляет его")
        Component(convert_uc, "Convert Currency Use Case", "TypeScript Module", "Валидирует /convert, считает сумму по курсу, выбирает ответ и отправляет")
        Component(weather_uc, "Get Weather Use Case", "TypeScript Module", "Валидирует /weather, получает погоду, выбирает ответ и отправляет")
        Component(joke_uc, "Get Joke Use Case", "TypeScript Module", "Валидирует /joke, получает шутку (или список категорий без Dark, если шуток нет), выбирает ответ и отправляет")
        Component(dog_uc, "Get Dog Use Case", "TypeScript Module", "Получает адрес случайного фото, отправляет фото в чат; при ошибке сервиса или отправки выбирает текст ответа и отправляет его")
        Component(lotr_uc, "Get Lotr Quote Use Case", "TypeScript Module", "Получает случайную цитату, выбирает ответ (цитата или сервис недоступен) и отправляет")
        Component(cat_uc, "Get Cat Use Case", "TypeScript Module", "Валидирует длину текста /cat (если он есть, не длиннее 30 символов), получает адрес картинки (с надписью или без), отправляет фото; при ошибке выбирает текст ответа и отправляет его")
        Component(default_uc, "Default Help Use Case", "TypeScript Module", "Выбирает подсказку со списком команд и отправляет её")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет текст или фото и запоминает отправленный ответ")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие с профилем автора и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendMessage, sendPhoto, setWebhook")
        Component(frankfurter_client, "Frankfurter API Client", "TypeScript Module", "Запрос курса одной валюты к другой")
        Component(weather_client, "Weather API Client", "TypeScript Module", "Запрос текущей погоды по городу")
        Component(joke_client, "Joke API Client", "TypeScript Module", "Запрос случайной безопасной шутки, при желании из категории, и списка категорий")
        Component(dog_client, "Dog API Client", "TypeScript Module", "Запрос адреса случайного фото собаки")
        Component(the_one_client, "The One API Client", "TypeScript Module", "Запрос случайной цитаты с Bearer-токеном из конфигурации")
        Component(cataas_client, "CATAAS API Client", "TypeScript Module", "Два метода: адрес картинки со случайным котиком без надписи и с надписью")
        Component(users_client, "Users Client", "TypeScript Module", "Создаёт или обновляет пользователя")
        Component(message_log_client, "Message Log Client", "TypeScript Module", "Записывает сообщение, дубликаты пропускает")
        Component(db_client, "Supabase DB Client", "supabase-js", "Клиент с service_role")
    }
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

Boundary(external_apis, "External APIs") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
    System_Ext(jokeapi, "JokeAPI", "API шуток")
    System_Ext(dogceo, "Dog CEO", "API фото собак")
    System_Ext(theoneapi, "The One API", "API цитат из «Властелина колец»")
    System_Ext(cataas, "CATAAS", "API картинок с котиками и надписью")
}

UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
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

Rel(convert_uc, frankfurter_client, "получить курс")
Rel(weather_uc, weather_client, "получить погоду")
Rel(joke_uc, joke_client, "получить шутку, список категорий")
Rel(dog_uc, dog_client, "получить адрес фото")
Rel(lotr_uc, the_one_client, "получить цитату")
Rel(cat_uc, cataas_client, "котик без надписи или с надписью (выбор по наличию текста)")

Rel(start_uc, reply_in_chat, "replyWithText")
Rel(convert_uc, reply_in_chat, "replyWithText")
Rel(weather_uc, reply_in_chat, "replyWithText")
Rel(joke_uc, reply_in_chat, "replyWithText")
Rel(dog_uc, reply_in_chat, "replyWithPhoto, replyWithText")
Rel(lotr_uc, reply_in_chat, "replyWithText")
Rel(cat_uc, reply_in_chat, "replyWithPhoto, replyWithText")
Rel(default_uc, reply_in_chat, "replyWithText")

Rel(reply_in_chat, telegram_client, "sendMessage, sendPhoto")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, users_client, "upsert автора")
Rel(message_log, message_log_client, "сохранить сообщение")
Rel(users_client, db_client, "запрос")
Rel(message_log_client, db_client, "запрос")
Rel(db_client, db, "INSERT, UPSERT", "Data API")

Rel(telegram_client, telegram, "Bot API", "HTTPS")
Rel(frankfurter_client, frankfurter, "GET /v2/rate", "HTTPS")
Rel(weather_client, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(joke_client, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(dog_client, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(the_one_client, theoneapi, "GET /v2/quotes/random/", "HTTPS")
Rel(cataas_client, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")
```

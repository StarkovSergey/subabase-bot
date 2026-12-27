# C4 Level 3 — Component: Погода в городе

Компоненты, задействованные в сценарии [`uc-get-weather`](../../use-cases/user/uc-get-weather.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Погода в городе (/weather)

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Определяет команду /weather и передаёт название города в use case")
        Component(weather_presenter, "Get Weather Presenter", "TypeScript Module", "Формирует тексты: погода, город не указан, город не найден, сервис недоступен")
    }

    Boundary(application, "Application", "Module") {
        Component(weather_uc, "Get Weather Use Case", "TypeScript Module", "Валидирует запрос, получает погоду, выбирает ответ и отправляет")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет ответ и запоминает его")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(weather_client, "Weather API Client", "TypeScript Module", "Запрос текущей погоды по городу")
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendMessage")
    }
}

Boundary(external_apis, "External APIs") {
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, weather_uc, "команда /weather, город")
Rel(weather_uc, weather_presenter, "тексты ответов (временная зависимость)")
Rel(weather_uc, weather_client, "получить погоду")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(weather_uc, reply_in_chat, "replyWithText")
Rel(reply_in_chat, telegram_client, "sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(weather_client, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

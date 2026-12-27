# C4 Level 3 — Component: Цитата из «Властелина колец»

Компоненты, задействованные в сценарии [`uc-lotr`](../../use-cases/user/uc-lotr.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Цитата из фильма (/lotr)

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Определяет команду /lotr; слова после неё игнорирует")
        Component(lotr_presenter, "Get Lotr Quote Presenter", "TypeScript Module", "Формирует тексты ответов: цитата в кавычках, сервис цитат недоступен")
    }

    Boundary(application, "Application", "Module") {
        Component(lotr_uc, "Get Lotr Quote Use Case", "TypeScript Module", "Получает случайную цитату, выбирает ответ (цитата или сервис недоступен) и отправляет")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет ответ и запоминает его")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(the_one_client, "The One API Client", "TypeScript Module", "Запрос случайной цитаты с Bearer-токеном из конфигурации; все сбои приводит к ошибке serviceUnavailable")
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendMessage")
    }
}

Boundary(external_apis, "External APIs") {
    System_Ext(theoneapi, "The One API", "API цитат из «Властелина колец»")
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, lotr_uc, "команда /lotr")
Rel(lotr_uc, lotr_presenter, "тексты ответов (временная зависимость)")
Rel(lotr_uc, the_one_client, "получить цитату")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(lotr_uc, reply_in_chat, "replyWithText")
Rel(reply_in_chat, telegram_client, "sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(the_one_client, theoneapi, "GET /v2/quotes/random/", "HTTPS")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

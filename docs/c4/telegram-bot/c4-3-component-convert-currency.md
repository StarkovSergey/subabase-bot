# C4 Level 3 — Component: Конвертация валют

Компоненты, задействованные в сценарии [`uc-convert-currency`](../../use-cases/user/uc-convert-currency.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Конвертация валют (/convert)

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Определяет команду /convert и передаёт сумму и коды валют в use case")
        Component(convert_presenter, "Convert Currency Presenter", "TypeScript Module", "Формирует тексты: результат, неверный формат, неизвестная валюта, сервис недоступен")
    }

    Boundary(application, "Application", "Module") {
        Component(convert_uc, "Convert Currency Use Case", "TypeScript Module", "Валидирует запрос, считает сумму по курсу, выбирает ответ и отправляет")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет ответ и запоминает его")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(frankfurter_client, "Frankfurter API Client", "TypeScript Module", "Запрос курса одной валюты к другой")
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendMessage")
    }
}

Boundary(external_apis, "External APIs") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, convert_uc, "команда /convert, сумма, из валюты, в валюту")
Rel(convert_uc, convert_presenter, "тексты ответов (временная зависимость)")
Rel(convert_uc, frankfurter_client, "получить курс")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(convert_uc, reply_in_chat, "replyWithText")
Rel(reply_in_chat, telegram_client, "sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(frankfurter_client, frankfurter, "GET /v2/rate", "HTTPS")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

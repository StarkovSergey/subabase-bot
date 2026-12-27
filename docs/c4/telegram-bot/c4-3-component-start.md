# C4 Level 3 — Component: Приветствие при старте

Компоненты, задействованные в сценарии [`uc-start`](../../use-cases/user/uc-start.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Приветствие (/start)

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Определяет команду /start и передаёт имя из профиля в use case")
        Component(start_presenter, "Start Presenter", "TypeScript Module", "Формирует текст приветствия с именем или без него")
    }

    Boundary(application, "Application", "Module") {
        Component(start_uc, "Start Message Use Case", "TypeScript Module", "Выбирает приветствие и отправляет его")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет ответ и запоминает его")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendMessage")
    }
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, start_uc, "команда /start, имя из профиля")
Rel(start_uc, start_presenter, "текст приветствия (временная зависимость)")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(start_uc, reply_in_chat, "replyWithText")
Rel(reply_in_chat, telegram_client, "sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

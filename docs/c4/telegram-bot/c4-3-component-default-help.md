# C4 Level 3 — Component: Подсказка при непонятном сообщении

Компоненты, задействованные в сценарии [`uc-default-help`](../../use-cases/user/uc-default-help.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Подсказка по умолчанию

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Направляет в use case всё, что не является известной командой: текст, /foo, стикер, фото")
        Component(help_presenter, "Default Help Presenter", "TypeScript Module", "Формирует текст со списком команд")
    }

    Boundary(application, "Application", "Module") {
        Component(default_uc, "Default Help Use Case", "TypeScript Module", "Выбирает подсказку со списком команд и отправляет её")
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
Rel(message_router, default_uc, "прочие сообщения")
Rel(default_uc, help_presenter, "текст подсказки (временная зависимость)")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(default_uc, reply_in_chat, "replyWithText")
Rel(reply_in_chat, telegram_client, "sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

# C4 Level 3 — Component: Приветствие при старте

Компоненты, задействованные в сценарии [`uc-start`](../../use-cases/user/uc-start.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Приветствие (/start)

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Bot Backend") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Router", "Hono Router", "Проверяет секрет webhook и передаёт Update в message router")
        Component(message_router, "Telegram Message Router", "JavaScript Module", "Определяет команду /start и передаёт имя из профиля в use case")
        Component(start_presenter, "Start Presenter", "JavaScript Module", "Формирует текст приветствия с именем или без него")
    }

    Boundary(application, "Application", "Module") {
        Component(start_uc, "Start Message Use Case", "JavaScript Module", "Выбирает приветствие и отправляет его")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(telegram_client, "Telegram API Client", "JavaScript Module", "Вызовы Bot API: sendMessage")
    }
}

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /telegram/webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, start_uc, "команда /start, имя из профиля")
Rel(start_uc, start_presenter, "текст приветствия (временная зависимость)")
Rel(start_uc, telegram_client, "sendMessage")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

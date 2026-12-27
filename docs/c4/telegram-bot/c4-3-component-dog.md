# C4 Level 3 — Component: Фото собаки

Компоненты, задействованные в сценарии [`uc-dog`](../../use-cases/user/uc-dog.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Фото собаки (/dog)

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Определяет команду /dog; слова после неё игнорирует")
        Component(dog_presenter, "Get Dog Presenter", "TypeScript Module", "Формирует тексты ошибок: сервис фото недоступен, не удалось отправить фото")
    }

    Boundary(application, "Application", "Module") {
        Component(dog_uc, "Get Dog Use Case", "TypeScript Module", "Получает адрес случайного фото и отправляет фото в чат; при ошибке сервиса или отправки выбирает текст ответа и отправляет его")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет ответ и запоминает его")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(dog_client, "Dog API Client", "TypeScript Module", "Запрос адреса случайного фото собаки")
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendPhoto, sendMessage")
    }
}

Boundary(external_apis, "External APIs") {
    System_Ext(dogceo, "Dog CEO", "API фото собак")
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, dog_uc, "команда /dog")
Rel(dog_uc, dog_presenter, "тексты ошибок (временная зависимость)")
Rel(dog_uc, dog_client, "получить адрес фото")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(dog_uc, reply_in_chat, "replyWithPhoto, replyWithText")
Rel(reply_in_chat, telegram_client, "sendPhoto, sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(dog_client, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

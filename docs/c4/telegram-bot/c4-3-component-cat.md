# C4 Level 3 — Component: Котик (с надписью или без)

Компоненты, задействованные в сценарии [`uc-cat`](../../use-cases/user/uc-cat.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Котик (/cat [текст])

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Определяет команду /cat и передаёт необязательный текст после неё (слова через пробел) в use case")
        Component(cat_presenter, "Get Cat Presenter", "TypeScript Module", "Формирует тексты ошибок: слишком длинный текст, текст не принят, сервис недоступен, не удалось отправить")
    }

    Boundary(application, "Application", "Module") {
        Component(cat_uc, "Get Cat Use Case", "TypeScript Module", "Валидирует длину текста (если он есть, не длиннее 30 символов), по наличию текста выбирает, какого котика запросить (с надписью или без), отправляет фото; при ошибке выбирает текст ответа и отправляет его")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет ответ и запоминает его")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(cataas_client, "CATAAS API Client", "TypeScript Module", "Два метода: адрес картинки со случайным котиком без надписи и с надписью; кодирует текст для адреса, ошибки приводит к кодам textRejected и serviceUnavailable")
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendPhoto, sendMessage")
    }
}

Boundary(external_apis, "External APIs") {
    System_Ext(cataas, "CATAAS", "API картинок с котиками и надписью")
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, cat_uc, "команда /cat, текст надписи (необязателен)")
Rel(cat_uc, cat_presenter, "тексты ответов (временная зависимость)")
Rel(cat_uc, cataas_client, "котик без надписи или с надписью (выбор по наличию текста)")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(cat_uc, reply_in_chat, "replyWithPhoto, replyWithText")
Rel(reply_in_chat, telegram_client, "sendPhoto, sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(cataas_client, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

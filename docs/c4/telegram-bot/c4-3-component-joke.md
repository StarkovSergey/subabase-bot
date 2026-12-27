# C4 Level 3 — Component: Шутка

Компоненты, задействованные в сценарии [`uc-joke`](../../use-cases/user/uc-joke.md). Общая картина — в [`c4-3-component.md`](c4-3-component.md).

> **Переходный этап.** Use case импортирует presenter напрямую (связь `use case → presenter`). Это **временное нарушение** направления зависимостей: позже оно будет устранено инверсией зависимостей через порты.

```mermaid
C4Component
title Component Diagram — Шутка (/joke)

System_Ext(telegram, "Telegram", "Bot API и доставка webhook")

Container_Boundary(backend, "Telegram Webhook Function") {
    Boundary(presentation, "Presentation", "Module") {
        Component(webhook_router, "Telegram Webhook Function", "Supabase Edge Function", "Проверяет секрет webhook (заголовок X-Telegram-Bot-Api-Secret-Token) и передаёт Update в message router; ошибки обработки не пробрасывает, чтобы Telegram не повторял запрос")
        Component(message_router, "Telegram Message Router", "TypeScript Module", "Определяет команду /joke и передаёт аргументы после неё в use case")
        Component(joke_presenter, "Get Joke Presenter", "TypeScript Module", "Формирует тексты: шутка из одной или двух частей, неверный запрос, нет шуток в категории (со списком категорий или без него), сервис недоступен")
    }

    Boundary(application, "Application", "Module") {
        Component(joke_uc, "Get Joke Use Case", "TypeScript Module", "Валидирует запрос, получает шутку (при отсутствии шуток в категории — ещё и список категорий без Dark), выбирает ответ и отправляет")
        Component(reply_in_chat, "Reply In Chat", "TypeScript Module", "Отправляет ответ и запоминает его")
        Component(message_log, "Message Log", "TypeScript Module", "Сохраняет входящие и ответы бота")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(joke_client, "Joke API Client", "TypeScript Module", "Запрос случайной безопасной шутки, при желании из категории, и списка категорий")
        Component(telegram_client, "Telegram API Client", "TypeScript Module", "Вызовы Bot API: sendMessage")
    }
}

Boundary(external_apis, "External APIs") {
    System_Ext(jokeapi, "JokeAPI", "API шуток")
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, webhook_router, "POST /functions/v1/telegram-webhook", "HTTPS")
Rel(webhook_router, message_router, "передаёт Update")
Rel(message_router, joke_uc, "команда /joke, категория")
Rel(joke_uc, joke_presenter, "тексты ответов (временная зависимость)")
Rel(joke_uc, joke_client, "получить шутку, список категорий")
Rel(message_router, message_log, "запомнить входящее (до ответа)")
Rel(joke_uc, reply_in_chat, "replyWithText")
Rel(reply_in_chat, telegram_client, "sendMessage")
Rel(reply_in_chat, message_log, "запомнить ответ бота")
Rel(message_log, db, "через адаптеры, см. общую диаграмму")
Rel(joke_client, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(telegram_client, telegram, "Bot API", "HTTPS")
```

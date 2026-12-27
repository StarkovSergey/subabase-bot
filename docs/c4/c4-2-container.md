# C4 Level 2 — Container

Здесь два отдельных приложения:

- **Бэкенд бота** — пять [Supabase Edge Functions](https://supabase.com/docs/guides/functions) (Deno, TypeScript) и база Postgres. Код лежит в `supabase/`: точки входа — `supabase/functions/*/index.ts`, общая логика — в `supabase/src`.
- **Админка** — фронтенд в своём репозитории [bot-admin-frontend](https://github.com/StarkovSergey/bot-admin-frontend). С бэкендом её связывает только [контракт Admin API](../api/admin-api.md).

Подробнее:

- [Компоненты `telegram-webhook`](telegram-bot/c4-3-component.md)
- [Компоненты Admin API](admin-api/c4-3-component-admin-api.md)
- [ER-диаграмма базы](../db/er-diagram.md)
- Развёртывание: [продакшен](c4-deployment-prod.md), [локально](c4-deployment-local.md)

```mermaid
C4Container
title Container Diagram — Telegram-бот и админка

Person(user, "Пользователь", "Пишет боту в личку или в группе")
Person(owner, "Владелец бота", "Читает переписку в админке")
Person(developer, "Разработчик", "Деплоит и регистрирует webhook")
System_Ext(telegram, "Telegram", "Доставляет сообщения и принимает ответы бота")

System_Boundary(system, "Telegram-бот: бэкенд (Supabase)") {
    Container(webhook, "telegram-webhook", "Supabase Edge Function", "Проверяет секрет, пишет журнал, выполняет команды и отвечает пользователю")
    Container(admin_dialogs, "admin-dialogs", "Supabase Edge Function", "Отдаёт список диалогов; только чтение, без авторизации")
    Container(set_webhook, "set-webhook", "Supabase Edge Function", "Регистрирует telegram-webhook в Telegram; идемпотентна")
    Container(admin_messages, "admin-messages", "Supabase Edge Function", "Отдаёт страницу сообщений; только чтение, без авторизации")
    Container(health, "health", "Supabase Edge Function", "Проверка, что деплой жив")
    ContainerDb(db, "База данных", "Supabase Postgres", "users, messages, view admin_dialogs")
}

System_Boundary(frontend, "Фронтенд (Render)") {
    Container(admin, "Админка", "React SPA, Vite, TanStack Query", "Список диалогов и сообщения по 5 на странице")
}

Boundary(external_apis, "Внешние API") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
    System_Ext(jokeapi, "JokeAPI", "API шуток")
    System_Ext(dogceo, "Dog CEO", "API фото собак")
    System_Ext(theoneapi, "The One API", "API цитат")
    System_Ext(cataas, "CATAAS", "API картинок с котиками")
}

UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="2")

Rel(user, telegram, "Пишет сообщения и команды")
Rel(telegram, webhook, "POST /functions/v1/telegram-webhook с секретным заголовком", "HTTPS")
Rel(webhook, telegram, "sendMessage, sendPhoto", "HTTPS / Bot API")
Rel(webhook, db, "Пишет пользователей и журнал переписки", "Data API")

Rel(owner, admin, "Смотрит переписку", "браузер")
Rel(admin, admin_dialogs, "GET /functions/v1/admin-dialogs", "HTTPS, JSON")
Rel(admin, admin_messages, "GET /functions/v1/admin-messages?chatId&page", "HTTPS, JSON")
Rel(admin_dialogs, db, "Читает view admin_dialogs", "Data API")
Rel(admin_messages, db, "Считает и читает сообщения", "Data API")

Rel(developer, set_webhook, "POST /functions/v1/set-webhook", "HTTPS")
Rel(set_webhook, telegram, "setWebhook (url + secret_token)", "HTTPS / Bot API")
Rel(developer, health, "GET /functions/v1/health", "HTTPS")

Rel(webhook, frankfurter, "GET /v2/rate/{from}/{to}", "HTTPS")
Rel(webhook, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(webhook, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(webhook, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(webhook, theoneapi, "GET /v2/quotes/random/ (Bearer-токен)", "HTTPS")
Rel(webhook, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")

UpdateRelStyle(telegram, webhook, $offsetX="-200", $offsetY="-25")
UpdateRelStyle(webhook, telegram, $offsetX="70", $offsetY="10")
UpdateRelStyle(set_webhook, telegram, $offsetX="190", $offsetY="-130")
```

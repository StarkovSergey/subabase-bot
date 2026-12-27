# C4 Level 2 — Container

Бот состоит из двух [Supabase Edge Functions](https://supabase.com/docs/guides/functions) (Deno, TypeScript), ещё две отдают данные админке по [контракту Admin API](../api/admin-api.md). Весь код лежит в `supabase/`: точки входа — `supabase/functions/*/index.ts`, общая логика (adapters, application, presentation, `config.ts`) — в `supabase/src` и подключается к функциям относительными импортами. Где и как функции запускаются — на deployment-диаграммах:

- [Продакшен (Supabase)](c4-deployment-prod.md)
- [Локальная разработка](c4-deployment-local.md)

```mermaid
C4Container
title Container Diagram — Telegram-бот (валюты, погода, шутки, фото собак, цитаты, котики)

Person(user, "Пользователь", "Пишет боту в личку или в группе")
Person(developer, "Разработчик", "Деплоит функции и один раз регистрирует webhook")
Person(owner, "Владелец бота", "Читает переписку в админке")
System_Ext(telegram, "Telegram", "Доставляет сообщения и принимает ответы бота")
System_Ext(admin, "Админка", "Отдельное веб-приложение в браузере")

System_Boundary(system, "Telegram-бот") {
    Container(webhook, "telegram-webhook", "Supabase Edge Function, Deno, TypeScript", "Проверяет секрет webhook, маршрутизирует команды, вызывает внешние API и отвечает пользователю")
    Container(set_webhook, "set-webhook", "Supabase Edge Function, Deno, TypeScript", "Регистрирует telegram-webhook как webhook бота; идемпотентна, вызывается вручную")
    Container(admin_api, "admin-dialogs, admin-messages", "Supabase Edge Functions, Deno, TypeScript", "Отдают список диалогов и страницы сообщений; только чтение")
    ContainerDb(db, "База данных", "Supabase Postgres", "users, messages, view admin_dialogs")
}

Boundary(external_apis, "Внешние API") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
    System_Ext(jokeapi, "JokeAPI", "API шуток")
    System_Ext(dogceo, "Dog CEO", "API фото собак")
    System_Ext(theoneapi, "The One API", "API цитат")
    System_Ext(cataas, "CATAAS", "API картинок с котиками")
}

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(user, telegram, "Пишет сообщения и команды")
Rel(webhook, db, "Пишет журнал переписки", "Data API")
Rel(owner, admin, "Смотрит переписку")
Rel(admin, admin_api, "GET /functions/v1/admin-dialogs, /admin-messages", "HTTPS")
Rel(admin_api, db, "Читает журнал", "Data API")
Rel(telegram, webhook, "POST /functions/v1/telegram-webhook (заголовок X-Telegram-Bot-Api-Secret-Token)", "HTTPS")
Rel(webhook, telegram, "sendMessage, sendPhoto", "HTTPS / Bot API")
Rel(developer, set_webhook, "POST /functions/v1/set-webhook", "HTTPS")
Rel(set_webhook, telegram, "setWebhook (url + secret_token)", "HTTPS / Bot API")
Rel(webhook, frankfurter, "GET /v2/rate/{from}/{to}", "HTTPS")
Rel(webhook, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(webhook, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(webhook, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(webhook, theoneapi, "GET /v2/quotes/random/ (Bearer-токен)", "HTTPS")
Rel(webhook, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")
```

# C4 Deployment — продакшен (Supabase)

Бот работает как две Edge Functions в проекте [Supabase](https://supabase.com): `telegram-webhook` принимает апдейты, `set-webhook` регистрирует webhook в Telegram. Соответствует контейнерной диаграмме [`c4-2-container.md`](c4-2-container.md).

Локальный вариант: [`c4-deployment-local.md`](c4-deployment-local.md). Внешние API на этой диаграмме свёрнуты в один блок, а какие именно запросы к ним уходят — см. [`c4-2-container.md`](c4-2-container.md).

- Деплой выполняется вручную из корня репозитория: `supabase functions deploy telegram-webhook` и `supabase functions deploy set-webhook` (проект залинкован командой `supabase link`). Supabase CLI и `curl` на диаграмме показаны на машине разработчика: они не часть работающей системы, но именно через них код попадает в Supabase и регистрируется webhook.
- HTTPS на домене `<project-ref>.supabase.co` терминирует Supabase, функции доступны по `https://<project-ref>.supabase.co/functions/v1/<имя-функции>`.
- В `supabase/config.jsonc` у обеих функций `verify_jwt: false`: Telegram не присылает JWT. `telegram-webhook` защищён секретным заголовком `X-Telegram-Bot-Api-Secret-Token` (значение `WEBHOOK_SECRET`).
- Секреты (`TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`, `THE_ONE_API_TOKEN`) задаются командой `supabase secrets set`, в Git их нет. `SUPABASE_URL` Supabase подставляет сам.
- `PUBLIC_URL` не обязателен: по умолчанию берётся `SUPABASE_URL`. `set-webhook` собирает из него адрес `<PUBLIC_URL>/functions/v1/telegram-webhook` и вызывает `setWebhook`. Функцию нужно вызвать один раз после первого деплоя и повторно при смене адреса или `WEBHOOK_SECRET`. Она открыта (`auth: none`), но идемпотентна.
- Процесса со стартовым хуком нет: webhook регистрируется не при старте, а только вызовом `set-webhook`.

```mermaid
C4Deployment
title Deployment Diagram — продакшен (Supabase)

Deployment_Node(dev_machine, "Компьютер разработчика", "Локальная машина") {
    Container(curl, "curl", "HTTP-клиент", "Один раз вызывает set-webhook")
    Container(cli, "Supabase CLI", "supabase", "functions deploy, secrets set")
}

Deployment_Node(supabase, "Supabase", "Проект <project-ref>.supabase.co, Edge Functions (Deno)") {
    Container(set_webhook, "set-webhook", "Edge Function, TypeScript", "/functions/v1/set-webhook, verify_jwt: false")
    Container(webhook, "telegram-webhook", "Edge Function, TypeScript", "/functions/v1/telegram-webhook, verify_jwt: false")
}

Deployment_Node(external, "Внешние сервисы", "Публичные API") {
    System_Ext(telegram, "Telegram", "Bot API: доставка сообщений и webhook")
    System_Ext(external_apis, "Внешние API", "Frankfurter, WeatherAPI.com, JokeAPI, Dog CEO, The One API, CATAAS")
}

UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")

Rel(curl, set_webhook, "POST", "HTTPS")
Rel(cli, set_webhook, "functions deploy", "HTTPS")
Rel(cli, webhook, "functions deploy", "HTTPS")
Rel(set_webhook, telegram, "setWebhook", "Bot API")
BiRel(telegram, webhook, "апдейты / ответы", "HTTPS")
Rel(webhook, external_apis, "GET", "HTTPS")
```

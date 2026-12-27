# C4 Deployment — продакшен

Бэкенд работает в проекте [Supabase](https://supabase.com) (Edge Functions и Postgres), админка — на [Render](https://render.com) как Static Site. Контейнеры описаны в [`c4-2-container.md`](c4-2-container.md), локальный вариант — в [`c4-deployment-local.md`](c4-deployment-local.md).

- **Бэкенд** деплоится вручную из корня репозитория: `supabase db push --remote` (без `--remote` обновится только локальная база), затем `supabase functions deploy`.
- **Админка** настроена через `render.yaml` в её репозитории: Render собирает ветку `week4` после каждого коммита. Адрес функций задаётся переменной `VITE_API_URL` в панели Render и подставляется при сборке.
- **Доступ.** У всех функций `verify_jwt: false`. `telegram-webhook` защищён заголовком `X-Telegram-Bot-Api-Secret-Token`. Админские функции открыты: переписку увидит любой, кто знает адрес.
- **Секреты** (`TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`, `THE_ONE_API_TOKEN`) задаются командой `supabase secrets set`. `SUPABASE_URL` и ключ `service_role` Supabase подставляет сам.
- **Webhook** регистрируется только вызовом `set-webhook`: после первого деплоя, смены `WEBHOOK_SECRET` или локального запуска.

```mermaid
C4Deployment
title Deployment Diagram — продакшен

Deployment_Node(dev_machine, "Компьютер разработчика", "Локальная машина") {
    Container(cli, "Supabase CLI", "supabase", "db push --remote, functions deploy, secrets set")
    Container(curl, "curl", "HTTP-клиент", "Вызывает set-webhook")
}

Deployment_Node(browser, "Компьютер владельца", "Браузер") {
    Container(admin_app, "Админка", "React SPA", "Выполняется в браузере")
}

Deployment_Node(render, "Render", "Static Site") {
    Container(static_site, "bot-admin-frontend", "HTML, JS, CSS", "Собранное приложение из dist/")
}

Deployment_Node(github, "GitHub", "Репозиторий админки") {
    Container(repo, "bot-admin-frontend", "Git, ветка week4", "Исходники и render.yaml")
}

Deployment_Node(supabase, "Supabase", "Проект <project-ref>.supabase.co") {
    Deployment_Node(edge, "Edge Functions", "Deno") {
        Container(webhook, "telegram-webhook", "Edge Function", "Бот")
        Container(set_webhook, "set-webhook", "Edge Function", "Регистрация webhook")
        Container(admin_dialogs, "admin-dialogs", "Edge Function", "Список диалогов")
        Container(admin_messages, "admin-messages", "Edge Function", "Страницы сообщений")
        Container(health, "health", "Edge Function", "Проверка деплоя")
    }
    ContainerDb(db, "Postgres", "Supabase", "users, messages, admin_dialogs")
}

Deployment_Node(external, "Внешние сервисы", "Публичные API") {
    System_Ext(telegram, "Telegram", "Bot API: доставка сообщений и webhook")
    System_Ext(external_apis, "Внешние API", "Frankfurter, WeatherAPI.com, JokeAPI, Dog CEO, The One API, CATAAS")
}

UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="2")

Rel(cli, webhook, "functions deploy (все функции)", "HTTPS")
Rel(cli, db, "db push --remote", "Миграции")
Rel(curl, set_webhook, "POST", "HTTPS")
Rel(repo, static_site, "Сборка и деплой после коммита")
Rel(static_site, admin_app, "Отдаёт статику", "HTTPS")
Rel(admin_app, admin_dialogs, "GET", "HTTPS")
Rel(admin_app, admin_messages, "GET", "HTTPS")
Rel(admin_dialogs, db, "Читает")
Rel(admin_messages, db, "Читает")
Rel(webhook, db, "Пишет журнал")
BiRel(telegram, webhook, "апдейты / ответы", "HTTPS")
Rel(set_webhook, telegram, "setWebhook", "Bot API")
Rel(webhook, external_apis, "GET", "HTTPS")
```

# C4 Deployment — локальная разработка

Бэкенд работает в локальном Supabase-стеке (Docker), админка — на dev-сервере Vite. Telegram не может достучаться до `localhost`, поэтому API пробрасывается наружу через Cloudflare Quick Tunnel (`cloudflared`).

Продакшен-вариант: [`c4-deployment-prod.md`](c4-deployment-prod.md), контейнеры: [`c4-2-container.md`](c4-2-container.md).

- **Запуск бэкенда:** `deno task dev:start` поднимает туннель и стек и регистрирует webhook, если адрес туннеля новый. Остановить: `deno task dev:down`.
- **Конфигурация:** `supabase/functions/.env.local` (секреты и `PUBLIC_URL`, который `dev:start` записывает сам), в Git не попадает.
- **Новые функции** появляются после перезапуска стека (`deno task dev:start --restart`). Запуск с hot reload из терминала: `deno task dev:fn`.
- **Запуск админки:** `pnpm dev` в репозитории `bot-admin-frontend`, в его `.env.local` — `VITE_API_URL=http://127.0.0.1:54321/functions/v1`.

```mermaid
C4Deployment
title Deployment Diagram — локальная разработка

Deployment_Node(internet, "Интернет", "Публичная сеть") {
    System_Ext(telegram, "Telegram", "Bot API: доставка сообщений и webhook")
    System_Ext(tunnel_edge, "Cloudflare Quick Tunnel", "*.trycloudflare.com")
    System_Ext(apis, "Внешние API", "Frankfurter, WeatherAPI.com, JokeAPI, Dog CEO, The One API, CATAAS")
}

Deployment_Node(dev_machine, "Компьютер разработчика", "Локальная машина") {
    Container(tunnel_client, "cloudflared", "tunnel --url :54321", "Пробрасывает туннель на API-шлюз")
    Deployment_Node(browser, "Фронтенд: bot-admin-frontend", "Браузер, localhost:5173") {
        Container(admin_app, "Админка", "React SPA, Vite dev server", "Читает переписку")
    }
    Deployment_Node(docker, "Docker: локальный Supabase", "deno task dev:start") {
        Container(kong, "Kong", "API-шлюз, :54321", "Маршрутизирует /functions/v1 и Data API")
        Deployment_Node(edge, "Edge Runtime", "Deno") {
            Container(webhook, "telegram-webhook", "Edge Function", "Бот")
            Container(set_webhook, "set-webhook", "Edge Function", "Регистрация webhook")
            Container(admin_dialogs, "admin-dialogs", "Edge Function", "Список диалогов")
            Container(admin_messages, "admin-messages", "Edge Function", "Страницы сообщений")
            Container(health, "health", "Edge Function", "Проверка стека")
        }
        ContainerDb(db, "Postgres", ":54322", "users, messages, admin_dialogs")
        Container(studio, "Studio", ":54323", "Просмотр базы")
    }
}

UpdateLayoutConfig($c4ShapeInRow="2", $c4BoundaryInRow="1")

Rel(telegram, tunnel_edge, "POST update", "HTTPS")
Rel(tunnel_edge, tunnel_client, "Туннель", "Cloudflare Tunnel")
Rel(tunnel_client, kong, "Проксирует", "HTTP")
Rel(admin_app, kong, "GET admin-dialogs, admin-messages", "HTTP")
Rel(kong, webhook, "Вызывает", "HTTP")
Rel(kong, admin_dialogs, "Вызывает", "HTTP")
Rel(kong, admin_messages, "Вызывает", "HTTP")
Rel(webhook, db, "Пишет журнал", "Data API через Kong")
Rel(admin_dialogs, db, "Читает", "Data API через Kong")
Rel(admin_messages, db, "Читает", "Data API через Kong")
Rel(studio, db, "Читает и правит")
Rel(webhook, telegram, "sendMessage, sendPhoto", "Bot API")
Rel(set_webhook, telegram, "setWebhook", "Bot API")
Rel(webhook, apis, "GET", "HTTPS")
```

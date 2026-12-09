# C4 Deployment — локальная разработка

Функции запускаются на машине разработчика локальным Supabase-стеком. Telegram не может достучаться до `localhost`, поэтому наружу порт Edge Functions пробрасывается через Cloudflare Quick Tunnel (`cloudflared`).

Продакшен-вариант: [`c4-deployment-prod.md`](c4-deployment-prod.md). Контейнерная диаграмма: [`c4-2-container.md`](c4-2-container.md). Внешние API на диаграмме свёрнуты в один блок, детали запросов — в контейнерной диаграмме.

- Локальный стек Supabase крутится в Docker: нужен запущенный Docker (Docker Desktop или Docker Engine). `supabase start` поднимает контейнеры сервисов Supabase, в том числе API-шлюз Kong (`http://127.0.0.1:54321`, порт из `supabase/config.jsonc`) и Edge Runtime, который исполняет функции. На диаграмме он показан блоком «Docker: локальный Supabase», внутри него обе Edge Functions; запрос к ним идёт через Kong по `/functions/v1/<имя-функции>`.
- Запуск функций: `supabase functions serve --env-file .env`. Код из `supabase/` монтируется в контейнер Edge Runtime, изменения подхватываются без перезапуска стека.
- Туннель: `cloudflared tunnel --url http://127.0.0.1:54321`, выдаёт публичный URL вида `*.trycloudflare.com`.
- Конфигурация — файл `.env` (секреты и `PUBLIC_URL` с текущим URL туннеля), в `.gitignore`. Без `PUBLIC_URL` `config.ts` возьмёт локальный `SUPABASE_URL`, который Telegram недоступен.
- URL туннеля меняется при каждом запуске `cloudflared`: после этого обнови `PUBLIC_URL`, перезапусти `functions serve` и снова вызови `curl -X POST http://127.0.0.1:54321/functions/v1/set-webhook`. Автоматической регистрации при старте больше нет.

```mermaid
C4Deployment
title Deployment Diagram — локальная разработка

Deployment_Node(internet, "Интернет", "Публичная сеть") {
    System_Ext(tunnel_edge, "Cloudflare Quick Tunnel", "*.trycloudflare.com: принимает HTTPS на публичный URL и передаёт в туннель")
    System_Ext(telegram, "Telegram", "Bot API: доставка сообщений и webhook")
}

Deployment_Node(dev_machine, "Компьютер разработчика", "Локальная машина") {
    Container(tunnel_client, "cloudflared", "cloudflared tunnel --url http://127.0.0.1:54321", "Пробрасывает трафик туннеля на локальный API-шлюз Supabase")
    Deployment_Node(docker, "Docker: локальный Supabase", "supabase start, supabase functions serve") {
        Container(set_webhook, "set-webhook", "Edge Function, TypeScript", "/functions/v1/set-webhook; вызывается вручную через curl")
        Container(webhook, "telegram-webhook", "Edge Function, TypeScript", "/functions/v1/telegram-webhook")
    }
}

Deployment_Node(external_apis, "Внешние API", "Публичные сервисы") {
    System_Ext(apis, "Внешние API", "Frankfurter, WeatherAPI.com, JokeAPI, Dog CEO, The One API, CATAAS")
}

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, tunnel_edge, "POST update", "HTTPS")
Rel(tunnel_edge, tunnel_client, "Туннель", "Cloudflare Tunnel")
Rel(tunnel_client, webhook, "Проксирует", "HTTP")
Rel(webhook, telegram, "sendMessage, sendPhoto", "Bot API")
Rel(set_webhook, telegram, "setWebhook", "Bot API")
Rel(webhook, apis, "GET", "HTTPS")
```

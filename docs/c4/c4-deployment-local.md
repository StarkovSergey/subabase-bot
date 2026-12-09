# C4 Deployment — локальная разработка

Бот запускается на машине разработчика. Telegram не может достучаться до `localhost`, поэтому наружу webhook пробрасывается через Cloudflare Quick Tunnel (`cloudflared`).

Продакшен-вариант: [`c4-deployment-prod.md`](c4-deployment-prod.md). Контейнерная диаграмма: [`c4-2-container.md`](c4-2-container.md).

- Бот: `pnpm dev` = `node --env-file .env --env-file .env.local --watch src/index.mjs`, слушает `http://localhost:3000`.
- Туннель: `pnpm tunnel` = `cloudflared tunnel --url http://localhost:3000`, выдаёт публичный URL вида `*.trycloudflare.com`.
- Конфигурация — файлы `.env` (секреты) и `.env.local` (`PUBLIC_URL` с текущим URL туннеля). Оба в `.gitignore`, шаблон — `.env.example`.
- URL туннеля меняется при каждом запуске `cloudflared`: после этого обнови `PUBLIC_URL` в `.env.local`, бот заново вызовет `setWebhook` при старте.

```mermaid
C4Deployment
title Deployment Diagram — локальная разработка

System_Ext(telegram, "Telegram", "Доставляет сообщения и принимает ответы бота")

Deployment_Node(cloudflare, "Cloudflare", "Quick Tunnel, *.trycloudflare.com") {
    Container(tunnel_edge, "Публичный эндпоинт туннеля", "Cloudflare Edge", "Принимает HTTPS-запросы на публичный URL и передаёт их в туннель")
}

Deployment_Node(dev_machine, "Компьютер разработчика", "Локальная машина") {
    Deployment_Node(tunnel_process, "cloudflared", "pnpm tunnel") {
        Container(tunnel_client, "Cloudflare Tunnel Client", "cloudflared", "Пробрасывает трафик туннеля на http://localhost:3000")
    }
    Deployment_Node(node_process, "Node.js", "pnpm dev: node --watch, .env и .env.local") {
        Container(backend, "Bot Backend", "Node.js, Hono", "Слушает http://localhost:3000; конфигурация из .env и .env.local")
    }
}

Deployment_Node(external_apis, "Внешние API", "Публичные сервисы") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
    System_Ext(jokeapi, "JokeAPI", "API шуток, без ключа")
    System_Ext(dogceo, "Dog CEO", "API фото собак, без ключа")
    System_Ext(theoneapi, "The One API", "API цитат, токен THE_ONE_API_TOKEN из .env")
    System_Ext(cataas, "CATAAS", "API картинок с котиками, без ключа")
}

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, tunnel_edge, "POST /telegram/webhook", "HTTPS")
Rel(tunnel_edge, tunnel_client, "Передаёт запросы", "Cloudflare Tunnel")
Rel(tunnel_client, backend, "Проксирует на localhost:3000", "HTTP")
Rel(backend, telegram, "sendMessage, sendPhoto, setWebhook", "HTTPS / Bot API")
Rel(backend, frankfurter, "GET /v2/rate/{from}/{to}", "HTTPS")
Rel(backend, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(backend, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(backend, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(backend, theoneapi, "GET /v2/quotes/random/ (Bearer-токен)", "HTTPS")
Rel(backend, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")
```

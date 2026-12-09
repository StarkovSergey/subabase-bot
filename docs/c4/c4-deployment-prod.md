# C4 Deployment — продакшен (Render)

Бот работает как Web Service на [render.com](https://render.com). Инфраструктура описана Blueprint-файлом [`render.yaml`](../../render.yaml). Соответствует контейнерной диаграмме [`c4-2-container.md`](c4-2-container.md).

Локальный вариант: [`c4-deployment-local.md`](c4-deployment-local.md).

- Код Render берёт из GitHub (ветка `main`) и сам деплоит: сборка `pnpm install --frozen-lockfile`, запуск `pnpm start`. На диаграмме репозиторий не показан: это процесс поставки, а не часть работающей системы.
- HTTPS на публичном домене `*.onrender.com` терминирует Render, в контейнер трафик приходит по HTTP на порт `3000`.
- Переменные окружения (`TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`, `THE_ONE_API_TOKEN`, `PUBLIC_URL`) задаются в Render Dashboard (`sync: false`), в Git их нет.
- `PUBLIC_URL` = публичный URL сервиса; по нему бот при старте вызывает `setWebhook`.

```mermaid
C4Deployment
title Deployment Diagram — продакшен (Render)

System_Ext(telegram, "Telegram", "Доставляет сообщения и принимает ответы бота")

Deployment_Node(render, "Render", "Облачная платформа render.com, Blueprint render.yaml") {
    Deployment_Node(web_service, "Web Service ai-fullstask-bot-lessons", "Node.js, plan free, ai-fullstask-bot-lessons.onrender.com") {
        Container(backend, "Bot Backend", "Node.js, Hono", "pnpm start: node src/index.mjs, порт 3000; переменные окружения из Render Dashboard")
    }
}

Deployment_Node(external_apis, "Внешние API", "Публичные сервисы") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
    System_Ext(jokeapi, "JokeAPI", "API шуток, без ключа")
    System_Ext(dogceo, "Dog CEO", "API фото собак, без ключа")
    System_Ext(theoneapi, "The One API", "API цитат, токен THE_ONE_API_TOKEN")
    System_Ext(cataas, "CATAAS", "API картинок с котиками, без ключа")
}

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(telegram, backend, "POST /telegram/webhook", "HTTPS")
Rel(backend, telegram, "sendMessage, sendPhoto, setWebhook", "HTTPS / Bot API")
Rel(backend, frankfurter, "GET /v2/rate/{from}/{to}", "HTTPS")
Rel(backend, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(backend, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(backend, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(backend, theoneapi, "GET /v2/quotes/random/ (Bearer-токен)", "HTTPS")
Rel(backend, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")
```

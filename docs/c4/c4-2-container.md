# C4 Level 2 — Container

Один деплоируемый backend: Node.js + Hono, webhook от Telegram. Диаграмма показывает **продакшен** (Render); где и как контейнер запускается — на deployment-диаграммах:

- [Продакшен (Render)](c4-deployment-prod.md)
- [Локальная разработка](c4-deployment-local.md)

```mermaid
C4Container
title Container Diagram — Telegram-бот (валюты, погода, шутки, фото собак, цитаты, котики)

Person(user, "Пользователь", "Пишет боту в личку или в группе")
System_Ext(telegram, "Telegram", "Доставляет сообщения и принимает ответы бота")

System_Boundary(system, "Telegram-бот") {
    Container(backend, "Bot Backend", "Node.js, Hono", "Принимает webhook, маршрутизирует команды, вызывает внешние API и отвечает пользователю")
}

Boundary(external_apis, "Внешние API") {
    System_Ext(frankfurter, "Frankfurter", "API курсов валют")
    System_Ext(weatherapi, "WeatherAPI.com", "API текущей погоды")
    System_Ext(jokeapi, "JokeAPI", "API шуток")
    System_Ext(dogceo, "Dog CEO", "API фото собак")
    System_Ext(theoneapi, "The One API", "API цитат из «Властелина колец»")
    System_Ext(cataas, "CATAAS", "API картинок с котиками, при желании с надписью")
}

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(user, telegram, "Пишет сообщения и команды")
Rel(telegram, backend, "POST /telegram/webhook", "HTTPS")
Rel(backend, telegram, "sendMessage, sendPhoto, setWebhook", "HTTPS / Bot API")
Rel(backend, frankfurter, "GET /v2/rate/{from}/{to}", "HTTPS")
Rel(backend, weatherapi, "GET /v1/current.json", "HTTPS")
Rel(backend, jokeapi, "GET /joke/{category}?safe-mode, GET /categories", "HTTPS")
Rel(backend, dogceo, "GET /breeds/image/random", "HTTPS")
Rel(backend, theoneapi, "GET /v2/quotes/random/ (Bearer-токен)", "HTTPS")
Rel(backend, cataas, "GET /cat?json=true, GET /cat/says/{text}?json=true", "HTTPS")
```

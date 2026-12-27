# C4 Level 1 — System Context

Telegram-бот: конвертация валют, погода, шутки, фото собак, цитаты из «Властелина колец» и котики (в том числе с надписью). Всю переписку он сохраняет, а владелец читает её в админке — отдельном фронтенд-приложении.

```mermaid
C4Context
title System Context — Telegram-бот и админка

Person(user, "Пользователь", "Пишет боту в личку или в группе")
System_Ext(telegram, "Telegram", "Доставляет сообщения между пользователем и ботом")
Person(owner, "Владелец бота", "Читает переписку в админке")
System(bot, "Telegram-бот", "Отвечает на команды, хранит журнал переписки и отдаёт его по API")
System(admin, "Админка", "Отдельное фронтенд-приложение: показывает переписку по диалогам и страницам")

Boundary(external_apis, "Внешние API") {
    System_Ext(frankfurter, "Frankfurter", "Отдаёт актуальные курсы валют")
    System_Ext(weatherapi, "WeatherAPI.com", "Отдаёт текущую погоду по городу")
    System_Ext(jokeapi, "JokeAPI", "Отдаёт случайную безопасную шутку, при желании из категории")
    System_Ext(dogceo, "Dog CEO", "Отдаёт адрес случайного фото собаки")
    System_Ext(theoneapi, "The One API", "Отдаёт случайную цитату из «Властелина колец», доступ по токену")
    System_Ext(cataas, "CATAAS", "Отдаёт адрес картинки со случайным котиком, при желании с надписью")
}

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(user, telegram, "Отправляет сообщения и команды")
Rel(owner, admin, "Смотрит переписку в браузере", "HTTPS")
Rel(admin, bot, "Запрашивает переписку", "HTTPS, JSON")
Rel(telegram, bot, "Webhook с апдейтами", "HTTPS")
Rel(bot, telegram, "Отправляет ответы", "HTTPS / Bot API")
Rel(bot, frankfurter, "Запрашивает курс", "HTTPS")
Rel(bot, weatherapi, "Запрашивает погоду", "HTTPS")
Rel(bot, jokeapi, "Запрашивает шутку", "HTTPS")
Rel(bot, dogceo, "Запрашивает фото собаки", "HTTPS")
Rel(bot, theoneapi, "Запрашивает цитату", "HTTPS")
Rel(bot, cataas, "Запрашивает котика", "HTTPS")

UpdateRelStyle(user, telegram, $offsetX="-60", $offsetY="-30")
UpdateRelStyle(telegram, bot, $offsetX="-160")
UpdateRelStyle(bot, telegram, $offsetX="20")
UpdateRelStyle(admin, bot, $offsetX="-70", $offsetY="-90")
```

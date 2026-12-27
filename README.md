# Telegram-бот на Supabase Edge Functions

## Edge-функции

| Функция             | Назначение                                                    | Доступ                         |
| ------------------- | ------------------------------------------------------------- | ------------------------------ |
| `telegram-webhook`  | Принимает апдейты от Telegram и отвечает на команды бота      | Заголовок `X-Telegram-Bot-Api-Secret-Token` |
| `set-webhook`       | Регистрирует вебхук `telegram-webhook` в Telegram (идемпотентно) | Открыта (`auth: none`)      |
| `admin-dialogs`     | Список диалогов для админки, [контракт](docs/api/admin-api.md) | Открыта (`auth: none`)      |
| `admin-messages`    | Сообщения для админки по страницам, [контракт](docs/api/admin-api.md) | Открыта (`auth: none`) |

## Переменные окружения (secrets)

| Переменная          | Описание                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `TELEGRAM_TOKEN`    | Токен бота от [@BotFather](https://t.me/BotFather)                                                |
| `WEBHOOK_SECRET`    | Произвольная секретная строка. Передаётся в Telegram как `secret_token` и проверяется в вебхуке   |
| `WEATHER_API_KEY`   | Ключ [WeatherAPI](https://www.weatherapi.com/)                                                    |
| `THE_ONE_API_TOKEN` | Токен [The One API](https://the-one-api.dev/)                                                     |
| `PUBLIC_URL`        | _Необязательно._ Публичный адрес проекта, например `https://<project-ref>.supabase.co`. Если не задан, берётся `SUPABASE_URL` |


## Деплой

```bash
supabase db push
supabase functions deploy telegram-webhook
supabase functions deploy set-webhook
supabase functions deploy admin-dialogs
supabase functions deploy admin-messages
```

## Установка вебхука (`set-webhook`)

Функция один раз регистрирует в Telegram адрес `<PUBLIC_URL>/functions/v1/telegram-webhook` вместе с `WEBHOOK_SECRET`. Вызывать её нужно вручную: после первого деплоя и каждый раз, когда меняется адрес функции или `WEBHOOK_SECRET`.

### Запрос

- **Метод:** любой (`GET` или `POST`)
- **URL:** `https://<project-ref>.supabase.co/functions/v1/set-webhook`
- **Авторизация:** не требуется (`auth: none`). Функция идемпотентна: повторный вызов просто ещё раз ставит тот же вебхук.
- **Тело:** не требуется.

```bash
curl -X POST "https://<project-ref>.supabase.co/functions/v1/set-webhook"
```

В ответе приходят `webhookUrl` и `result` — ответ Telegram API `setWebhook` как есть.

### Проверка

Убедиться, что вебхук установлен, можно напрямую через Telegram:

```bash
curl "https://api.telegram.org/bot<TELEGRAM_TOKEN>/getWebhookInfo"
```

В ответе `url` должен совпадать с `webhookUrl`, а `last_error_message` — отсутствовать.

### Локальный запуск

```bash
supabase start
supabase functions serve --env-file .env
```

Локально `SUPABASE_URL` указывает на внутренний адрес, недоступный для Telegram. Чтобы протестировать вебхук, подними туннель (например, ngrok или cloudflared) и задай `PUBLIC_URL` равным адресу туннеля.

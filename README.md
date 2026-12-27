# Telegram-бот на Supabase Edge Functions

## Функции

| Функция            | Назначение                                         |
| ------------------ | -------------------------------------------------- |
| `telegram-webhook` | Отвечает на команды бота и пишет журнал переписки  |
| `set-webhook`      | Регистрирует вебхук в Telegram                     |
| `admin-dialogs`    | Список диалогов ([API](docs/api/admin-api.md))     |
| `admin-messages`   | Сообщения по страницам ([API](docs/api/admin-api.md)) |
| `health`           | Проверка, что деплой жив                           |

> У админских функций нет авторизации: переписку увидит любой, кто знает адрес.

## Локально

Нужны Docker, Supabase CLI, Deno и cloudflared.

```bash
cp supabase/functions/.env.example supabase/functions/.env.local  # заполни
deno task dev:start   # стек, туннель и вебхук
deno task dev:down    # остановить
deno task check       # проверить типы
```

## Секреты

`TELEGRAM_TOKEN`, `WEBHOOK_SECRET`, `WEATHER_API_KEY`, `THE_ONE_API_TOKEN`.

В облаке: `supabase secrets set ИМЯ=значение`.

## Деплой

```bash
supabase db push --remote   # без --remote обновится только локальная база
supabase functions deploy   # все функции
curl https://<project-ref>.supabase.co/functions/v1/set-webhook
```

`set-webhook` нужен после первого деплоя, смены `WEBHOOK_SECRET` и локального запуска (он переключает вебхук на туннель).

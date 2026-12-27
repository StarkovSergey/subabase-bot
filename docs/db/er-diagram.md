# ER-диаграмма базы данных

Источник правды — миграции в [`supabase/migrations`](../../supabase/migrations).

```mermaid
erDiagram
    users |o--o{ messages : "пишет (messages.user_id)"
    users |o..o{ admin_dialogs : "собеседник (view)"
    messages }|..|| admin_dialogs : "группируются по chat_id (view)"

    users {
        bigint id PK "Telegram from.id"
        text first_name "NOT NULL, не пустое"
        text last_name "NULL"
        text username "NULL, без @"
        timestamptz updated_at "NOT NULL, default now()"
    }

    messages {
        bigint id PK "identity"
        bigint chat_id UK "NOT NULL, вместе с telegram_message_id"
        bigint telegram_message_id UK "NOT NULL"
        text role "NOT NULL: user или assistant"
        text text "NOT NULL, не пустой"
        timestamptz sent_at "NOT NULL, время отправки"
        bigint user_id FK "обязателен для user, NULL для assistant"
    }

    admin_dialogs {
        bigint chat_id "по строке на чат"
        text last_message_role "последнее сообщение"
        text last_message_text "последнее сообщение"
        timestamptz last_message_sent_at "последнее сообщение"
        bigint user_id "автор последнего входящего, NULL если нет"
        text user_first_name "NULL если нет"
        text user_last_name "NULL"
        text user_username "NULL"
    }
```

## Пояснения

- **`admin_dialogs` — это view, а не таблица.** Данных она не хранит, пунктирные связи на диаграмме — вычисляемые, внешних ключей там нет.
- **Отдельной таблицы чатов нет.** Диалог определяется значением `messages.chat_id`.
- **Защита от повторной доставки.** Пара `(chat_id, telegram_message_id)` уникальна.
- **Автор и роль.** `role = 'user'` требует `user_id`, `role = 'assistant'` запрещает.

## Индексы

| Индекс | Колонки | Для чего |
|---|---|---|
| `messages_chat_id_sent_at_idx` | `chat_id, sent_at desc, id desc` | Сообщения одного диалога, view |
| `messages_sent_at_idx` | `sent_at desc, id desc` | Лента всех диалогов |
| `messages_user_id_idx` | `user_id` | Связь с `users` |

## Права

На `users` и `messages` включён RLS без политик. У `anon` и `authenticated` прав на эти таблицы и view нет. Роль `service_role`, под которой работают функции, может:

| Объект | Права |
|---|---|
| `users` | `select`, `insert`, `update` |
| `messages` | `select`, `insert` |
| `admin_dialogs` | `select` (`security_invoker`) |

В схеме `public` есть ещё учебные таблицы `from-pgadmin` и `from-supabase-ui`. Приложение их не использует, поэтому на диаграмме их нет.

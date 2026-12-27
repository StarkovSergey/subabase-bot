# C4 Level 3 — Component: Admin API

Компоненты функций `admin-dialogs` и `admin-messages`. Это две отдельные функции с общим кодом в `supabase/src`. Эндпоинты, ответы и ошибки описаны в [контракте Admin API](../../api/admin-api.md), контейнеры — на [диаграмме уровня 2](../c4-2-container.md).

```mermaid
C4Component
title Component Diagram — Admin API

System_Ext(admin, "Админка", "React SPA в браузере")

Container_Boundary(backend, "Admin API (две Edge Functions)") {
    Boundary(presentation, "Presentation", "Module") {
        Component(dialogs_fn, "admin-dialogs", "Supabase Edge Function", "Точка входа; CORS и preflight — withSupabase")
        Component(messages_fn, "admin-messages", "Supabase Edge Function", "Точка входа; CORS и preflight — withSupabase")
        Component(admin_api, "Admin API", "admin-api.ts", "Пропускает только GET, разбирает chatId и page, переводит ошибки в HTTP-ответы")
        Component(presenter, "Admin Presenter", "TypeScript Module", "Собирает JSON по контракту")
    }

    Boundary(application, "Application", "Module") {
        Component(dialogs_uc, "Get Admin Dialogs Use Case", "TypeScript Module", "Возвращает все диалоги")
        Component(messages_uc, "Get Admin Messages Use Case", "TypeScript Module", "Считает страницы по 5, проверяет, что чат есть, расставляет сообщения от старых к новым")
    }

    Boundary(adapters, "Adapters", "Module") {
        Component(history_client, "Admin History Client", "TypeScript Module", "Запросы диалогов, количества и страницы сообщений")
        Component(db_client, "Supabase DB Client", "supabase-js", "Клиент с service_role")
    }
}

ContainerDb(db, "База данных", "Supabase Postgres", "users, messages, view admin_dialogs")

UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")

Rel(admin, dialogs_fn, "GET /functions/v1/admin-dialogs", "HTTPS")
Rel(admin, messages_fn, "GET /functions/v1/admin-messages", "HTTPS")
Rel(dialogs_fn, admin_api, "adminApi.dialogs")
Rel(messages_fn, admin_api, "adminApi.messages")
Rel(admin_api, dialogs_uc, "список диалогов")
Rel(admin_api, messages_uc, "chatId, page")
Rel(admin_api, presenter, "данные в JSON")
Rel(dialogs_uc, history_client, "listDialogs")
Rel(messages_uc, history_client, "countMessages, listNewestMessages, findDialogUsers")
Rel(history_client, db_client, "запросы")
Rel(db_client, db, "SELECT", "Data API")
```

# Сценарий — Погода в городе

```mermaid
sequenceDiagram
    actor user as Пользователь
    participant system as Система

    Note over user, system: Запрос погоды

    alt Город найден
        user->>+system: Отправляет /weather Минск
        system-->>-user: "🌤 Минск, Belarus (2026-11-11 14:30)<br/>Пасмурно, 3°C (ощущается как -0.4°C)<br/>Ветер 14.4 км/ч, влажность 81%"
    else Город не указан
        user->>+system: Отправляет /weather без города
        system-->>-user: "🤔 Не указан город.<br/>Формат: /weather <город><br/>Например: /weather Минск"
    else Город не найден
        user->>+system: Отправляет /weather Nowhereville
        system-->>-user: "❌ Не нашёл город «Nowhereville».<br/>Формат: /weather <город><br/>Например: /weather Минск"
    else Погода временно недоступна
        user->>+system: Отправляет /weather Минск
        system-->>-user: "⚠️ Сервис погоды сейчас недоступен, попробуй позже."
    end

    Note right of system: Городом считается весь текст после команды,<br/>в том числе с пробелами: New York, Нижний Новгород.<br/>Можно писать на русском или английском.<br/>В группе допустимо /weather@имя_бота.
```

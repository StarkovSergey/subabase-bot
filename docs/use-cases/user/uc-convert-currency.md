# Сценарий — Конвертация валют

```mermaid
sequenceDiagram
    actor user as Пользователь
    participant system as Система

    Note over user, system: Запрос пересчёта

    alt Успешный пересчёт
        user->>+system: Отправляет /convert 100 USD EUR
        system-->>-user: "💱 100 USD = 89.318 EUR<br/>Курс на 2026-11-10: 1 USD = 0.89318 EUR"
    else Неверный формат или не хватает параметров
        user->>+system: Отправляет /convert или /convert abc USD EUR
        system-->>-user: "🤔 Не понял запрос.<br/>Формат: /convert <сумма> <из валюты> <в валюту><br/>Например: /convert 100 USD EUR"
    else Неизвестная валюта
        user->>+system: Отправляет /convert 100 USD XXX
        system-->>-user: "❌ Не знаю такую валюту (XXX).<br/>Формат: /convert <сумма> <из валюты> <в валюту><br/>Например: /convert 100 USD EUR"
    else Курсы временно недоступны
        user->>+system: Отправляет корректный /convert 100 USD EUR
        system-->>-user: "⚠️ Сервис курсов сейчас недоступен, попробуй позже."
    end

    Note right of system: Сумма — положительное число, допускается<br/>дробная часть через точку или запятую.<br/>Коды валют без учёта регистра (usd = USD).<br/>Совпадение валют даёт курс 1.<br/>В группе допустимо /convert@имя_бота.
```

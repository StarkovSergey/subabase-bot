# Сценарий — Шутка

```mermaid
sequenceDiagram
    actor user as Пользователь
    participant system as Система

    Note over user, system: Запрос шутки

    alt Шутка из одной части
        user->>+system: Отправляет /joke
        system-->>-user: "😄 Text of a single-part joke."
    else Шутка из двух частей
        user->>+system: Отправляет /joke programming
        system-->>-user: "😄 What do you call a pile of kittens?<br/><br/>A meowntain."
    else Лишние слова после категории
        user->>+system: Отправляет /joke programming please
        system-->>-user: "🤔 Не понял запрос.<br/>Формат: /joke или /joke <категория><br/>Например: /joke programming"
    else Для категории нет шуток
        user->>+system: Отправляет /joke foo
        system-->>-user: "❌ Не нашёл шуток в категории «foo».<br/>Категории сервиса: Any, Misc, Programming, Pun, Spooky, Christmas<br/>Формат: /joke или /joke <категория><br/>Например: /joke programming"
    else Для категории нет шуток, список категорий недоступен
        user->>+system: Отправляет /joke foo
        system-->>-user: "❌ Не нашёл шуток в категории «foo».<br/>Формат: /joke или /joke <категория><br/>Например: /joke programming"
    else Сервис шуток временно недоступен
        user->>+system: Отправляет корректный /joke
        system-->>-user: "⚠️ Сервис шуток сейчас недоступен, попробуй позже."
    end

    Note right of system: Категория необязательна и состоит из одного слова,<br/>регистр не важен: programming = Programming.<br/>Без категории шутка выбирается из любой.<br/>В списке категорий нет Dark: в ней нет безопасных шуток,<br/>/joke dark отвечает так же, как на неизвестную категорию.<br/>Шутки только безопасные, на английском, без перевода.<br/>Шутка из двух частей: завязка, пустая строка, развязка.<br/>В группе допустимо /joke@имя_бота.
```

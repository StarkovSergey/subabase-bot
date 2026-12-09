# Сценарий — Приветствие при старте

```mermaid
sequenceDiagram
    actor user as Пользователь
    participant system as Система

    Note over user, system: Первый запуск

    user->>+system: Отправляет /start

    alt В профиле есть имя
        system-->>user: "👋 Привет, Аня! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак, цитаты из «Властелина колец» и котиков.<br/>Попробуй, например:<br/>/convert 100 USD EUR<br/>/weather Минск<br/>/joke programming<br/>/dog<br/>/lotr<br/>/cat Привет"
    else Имени в профиле нет
        system-->>user: "👋 Привет! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак, цитаты из «Властелина колец» и котиков.<br/>Попробуй, например:<br/>/convert 100 USD EUR<br/>/weather Минск<br/>/joke programming<br/>/dog<br/>/lotr<br/>/cat Привет"
    end

    deactivate system

    Note right of system: Регистр команды не важен:<br/>/START работает так же, как /start.<br/>В группе допустимо /start@имя_бота.
```

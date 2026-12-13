<div align="center">

<img src="src-tauri/icons/icon-android.png" alt="ScoutDeck Android" width="112" height="112" />

# ScoutDeck Android

**Мобильный музыкальный клиент для VK Музыки и YouTube Music в стиле AMOLED**

[![Release](https://img.shields.io/github/v/release/littlescout22/ScoutDeck-Android?style=for-the-badge&color=4e8cff&labelColor=0d0e12)](https://github.com/littlescout22/ScoutDeck-Android/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Android%20(arm64)-22c55e?style=for-the-badge&labelColor=0d0e12)](https://github.com/littlescout22/ScoutDeck-Android/releases/latest)
[![Tech](https://img.shields.io/badge/Rust%20%2B%20Tauri%20v2-ExoPlayer-ff4458?style=for-the-badge&labelColor=0d0e12)](#)

*Самостоятельный Android-проект, отдельный от [десктопной версии ScoutDeck](https://github.com/littlescout22/ScoutDeck).*

</div>

---

## Установка

1. Перейдите на страницу [**Releases**](https://github.com/littlescout22/ScoutDeck-Android/releases/latest).
2. Скачайте и установите **`ScoutDeck-arm64.apk`** на Android-смартфон (Android 8.0+, `aarch64`).
3. Последующие обновления можно проверять прямо в **Настройки -> Обновления (OTA)** внутри приложения.

---

## v2.2.0 (первый публичный релиз)

> Предыдущие версии (2.0.x - 2.1.x) разрабатывались как закрытые внутренние бета-сборки. Начиная с **v2.2.0**, Android-версия выходит в открытом доступе как самостоятельный проект.

- **Полный редизайн UI в стиле AMOLED**: чистый `#0D0E12` фон, сквиркл-кнопка Play (`#4E8CFF`), безрамочный список треков, мини-плеер с прогресс-полосой и полноэкранный плеер с вкладками **Обложка / Винил / Текст**.
- **Плавные 120fps жесты**: свайп вверх/вниз для открытия и закрытия плеера, свайп влево/вправо для переключения треков без мерцания обложек и без тяжёлого blur.
- **Темы и акценты**: 4 темы (**AMOLED**, **Полночь**, **Изумруд**, **Графит**) и 6 акцентных цветов с мгновенным переключением.
- **Стабильный YouTube Music на Android**: воспроизведение через нативный `ExoPlayer` и встроенный `WebView`-режим для обхода ограничений, а также режим **Авто-обход (DoH + TLS)** и поддержка системного VPN.
- **Собственные OTA-обновления**: проверка релизов переключена на репозиторий `ScoutDeck-Android`.
- **Оффлайн-кэш Opus**: выключен по умолчанию (включается в настройках или точечно для треков/плейлистов).

---

## Возможности

| Функция | Описание |
| :--- | :--- |
| **Моя волна VK + YT** | Персональный микс, объединяющий вашу музыку и рекомендации VK с лайками, джемами и чартами YouTube Music |
| **Единая библиотека и поиск** | Поиск по VK и YouTube Music, ваши треки, плейлисты VK, подборки, а также импорт плейлистов/джемов YouTube по ссылке |
| **Сохранение между сервисами** | Добавление любого трека в Мою музыку VK или в отдельный онлайн-плейлист на вашем аккаунте YouTube |
| **Умный синхронный текст** | Поддержка текстов с таймкодами (тап по строке для перемотки, настройка сдвига `+/-0.5s`, ручной поиск) |
| **Оффлайн-кэш (Opus)** | Сжатие в Opus (~96 кбит/с) для отдельных треков и целых плейлистов, управление очередью загрузок и лимитом кэша |
| **10-полосный эквалайзер** | Встроенный эквалайзер с пресетами и ручной настройкой частот от 32 Гц до 16 кГц, нормализация громкости и таймер сна |

---

## Сборка из исходников

```bash
git clone https://github.com/littlescout22/ScoutDeck-Android.git
cd ScoutDeck-Android
./build-apk.sh --install
```

Для локальной сборки требуются JDK 17, Android SDK 34, NDK `27.2.12479018`, Rust (`aarch64-linux-android`) и `tauri-cli`.

---

## Авторы

- **[@littlescout22](https://github.com/littlescout22)** : идея проекта, дизайн, тестирование и публикация.
- **Antigravity (Google Deepmind)** : мобильный интерфейс, Rust/Kotlin-интеграция (Tauri v2 + ExoPlayer), оффлайн-кэш и CI/CD.

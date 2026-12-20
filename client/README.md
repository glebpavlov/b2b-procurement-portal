# Client (Angular 21)

Клиентская часть кабинета покупателя. Полная документация проекта — в корневых [README.md](../README.md), [README.en.md](../README.en.md) и [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md).

Команды (из корня репозитория):

```bash
npm run dev -w client      # ng serve на :4200, /api проксируется на :3000
npm run build -w client    # сборка в client/dist/client/browser
npm run test -w client     # vitest unit-тесты (11 файлов, 38 тестов)
npm run typecheck -w client
npm run build:gh-pages -w client  # статическая сборка для GitHub Pages
```

Реализовано: полноценный UI кабинета (`features/order-cabinet`), два контура статусов (обработка + оплата), итог и счёт PDF, позиции с поиском/фильтрами и адаптивной вёрсткой (таблица на десктопе, карточки на мобильных), ожидающие позиции без цены `0 ₽`, диалоги согласования и вопроса менеджеру, тосты, скелетон/ошибка/пустые состояния, «Сбросить демо». i18n RU/EN — `core/i18n` и `I18nService`, тема — `ThemeService` (`.dark` на `<html>`, `localStorage`, `prefers-color-scheme`).

Для GitHub Pages клиент использует `base-href /b2b-procurement-portal/`, сначала обращается к Docker API с таймаутом 2.5 с, а при недоступности переходит на `public/assets/order.json` и `public/assets/invoice-demo.pdf` с теми же 4 сценариями. На VPS/Docker и localhost запросы идут на относительный `/api`.

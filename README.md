# Кабинет покупателя — B2B-прототип заявки

Прототип личного кабинета покупателя для торговой компании: покупатель видит свою заявку, этапы её обработки, подобранные позиции поставщика, итог по оценённым позициям и может скачать учебный PDF-счёт. Данные и документы в проекте учебные и не предназначены для реальных платежей.

Репозиторий организован как npm workspaces с двумя пакетами: `server/` (Express + TypeScript API) и `client/` (Angular 21, standalone-компоненты, Signals, Tailwind CSS).

- **Репозиторий:** <https://github.com/glebpavlov/b2b-procurement-portal>
- **Живое демо (GitHub Pages):** <https://glebpavlov.github.io/b2b-procurement-portal/>
- **Full-stack API-демо (Docker, :9443):** <https://cabinet.185-230-143-66.sslip.io:9443>

## Реализованные возможности

- **Backend:** доменные типы, безопасная загрузка `data/order.json`, 4 демо-сценария, REST API, потоковая выдача PDF-счёта, раздача собранного Angular в production и SPA-fallback. CORS разрешает `GET`/`OPTIONS` с GitHub Pages и localhost.
- **GitHub Pages:** статическая сборка с `base-href /b2b-procurement-portal/`; клиент сначала обращается к Docker API с таймаутом 2.5 с, а при недоступности прозрачно переходит на `assets/order.json` и `assets/invoice-demo.pdf` с теми же 4 сценариями.
- **Интерфейс кабинета:** верхняя панель с номером заявки и копированием, переключатели языка `RU`/`EN` и темы, баннер об учебных данных, панель из 4 демо-сценариев, кнопка «Сбросить демо».
- **Два контура статусов:** временная шкала обработки из 4 этапов и отдельный блок оплаты, а также блок «Что дальше» с указанием необходимого действия покупателя.
- **Итог и счёт:** прогресс подбора, сумма только по оценённым позициям с пояснением, кнопки «Скачать счёт (PDF)» и «Открыть PDF» (недоступны без подобранных позиций), карточка плательщика с пометкой об учебных реквизитах.
- **Позиции заявки:** поиск по названию/поставщику/артикулу, фильтр по статусу со счётчиками, таблица на десктопе и карточки на мобильных, явное сопоставление запроса покупателя и предложения поставщика. Ожидающая позиция показывает `—` вместо цены и пометку «Не включено в счёт» (никогда не отображается как `0 ₽`).
- **Диалоги и уведомления:** подтверждение частичного/полного согласования, вопрос менеджеру с inline-валидацией, auto-dismiss тосты, состояния загрузки (скелетон), ошибки с повтором и пустого результата фильтра.
- **i18n и тема:** расширяемый реестр локалей (`ru`, `en`), `I18nService` на Signals с `localStorage` и `TranslatePipe`; `ThemeService` на Signals с классом `.dark`, `localStorage` и fallback на `prefers-color-scheme`. Суммы форматируются из целых копеек без деления с плавающей точкой.
- **Тесты:** серверные unit/интеграционные тесты (`vitest` + `supertest`) и клиентские unit/интеграционные тесты (`vitest` + `jsdom`).

## Стек

| Слой | Технологии |
| --- | --- |
| Backend | Node.js 22+, Express 5, TypeScript 5.9 (strict), `tsx` для dev, `vitest` + `supertest` |
| Frontend | Angular 21 (standalone, Signals), TypeScript 5.9 (strict), Tailwind CSS 4, `vitest` + `jsdom` |
| Сборка | npm workspaces, `tsc` для сервера, `@angular/build` для клиента |
| Production | Express отдаёт `/api/*` и собранную статику Angular на порту `3000` |

## Структура проекта

```text
.
├── Dockerfile                # multi-stage образ на node:22-alpine (build + production runtime)
├── docker-compose.yml        # публикация только на 127.0.0.1:3001 -> 3000
├── .dockerignore
├── .github/workflows/
│   └── deploy-pages.yml      # GitHub Actions: сборка и публикация клиента на GitHub Pages
├── data/                     # исходные учебные данные (order.json, invoice-demo.pdf и др.)
├── docs/ARCHITECTURE.md      # архитектура, статусная модель, Docker/Deployment guide
├── server/
│   ├── src/
│   │   ├── config.ts         # PORT, DATA_DIR, CLIENT_DIST_DIR, INVOICE_FILENAME
│   │   ├── app.ts            # сборка Express-приложения, статика и SPA-fallback
│   │   ├── server.ts         # точка входа production/dev
│   │   ├── domain/           # типы, runtime-валидация, реестр сценариев, чистый трансформер
│   │   ├── data/             # FileOrderRepository (чтение и проверка order.json)
│   │   ├── services/         # OrderService, InvoiceService
│   │   ├── routes/           # health, order, invoice
│   │   └── http/             # формат ошибок API и error handler
│   ├── tests/                # vitest + supertest
│   └── vitest.config.ts
├── client/
│   ├── proxy.conf.json       # /api -> http://localhost:3000 в dev-режиме
│   ├── public/assets/        # order.json и invoice-demo.pdf для GitHub Pages fallback
│   ├── src/app/
│   │   ├── app.ts            # корневая оболочка, рендерит OrderCabinetComponent
│   │   ├── core/
│   │   │   ├── api/          # OrderApiService, resolver окружения, локальные сценарии
│   │   │   ├── models/       # типы ответа API и view-модели
│   │   │   ├── i18n/         # локали ru/en, реестр локалей, TranslatePipe
│   │   │   └── services/     # I18nService, ThemeService, ToastService
│   │   ├── shared/
│   │   │   ├── components/   # modal-dialog, toast-container
│   │   │   └── utils/        # форматирование рублей, фильтры, статусы, storage
│   │   └── features/order-cabinet/
│   │       ├── order-cabinet.component.*
│   │       └── components/   # header, scenario switcher, status overview,
│   │                         # payment, next action, summary, payer, items,
│   │                         # approval/question dialogs, skeleton
│   ├── src/testing/          # моки всех 4 сценариев и DOM-помощники тестов
│   └── angular.json
└── package.json              # корневые скрипты dev / build / test / start / typecheck
```

## Быстрый старт

Требования: Node.js `>= 22.12.0`, npm `>= 10`.

```bash
npm install

# Dev-режим: Express на :3000 и Angular dev-server на :4200 с прокси /api -> :3000
npm run dev

# Production-сборка и запуск на http://localhost:3000
npm run build
npm start
```

Проверка:

```bash
npm run typecheck   # строгая проверка типов server + client
npm test            # vitest server (37 тестов) + vitest client (38 тестов)
npm run build       # tsc server + ng build client
npm run build:gh-pages --workspace=client  # статическая сборка для GitHub Pages
```

## Корневые скрипты

| Скрипт | Назначение |
| --- | --- |
| `npm run dev` | Параллельно запускает `tsx watch server/src/server.ts` и `ng serve` (прокси `/api` настроен в `client/proxy.conf.json`) |
| `npm run build` | Собирает сервер в `server/dist` и клиент в `client/dist/client/browser` |
| `npm test` | Запускает тесты сервера и клиента |
| `npm run typecheck` | Проверяет типы сервера, серверных тестов и клиента |
| `npm start` | Запускает собранный сервер: API и статика Angular на одном порту (`PORT`, по умолчанию `3000`) |

## GitHub Pages

Статический клиент публикуется workflow `.github/workflows/deploy-pages.yml` при push в `main` (или вручную через `workflow_dispatch`). Сборка выполняется командой `npm run build:gh-pages --workspace=client`, использует `base-href /b2b-procurement-portal/`, а артефакт берётся из `client/dist/client/browser`.

```bash
npm run build:gh-pages --workspace=client
# Результат: client/dist/client/browser
```

На `glebpavlov.github.io` клиент сначала запрашивает `https://cabinet.185-230-143-66.sslip.io:9443/api` с таймаутом 2.5 с. Если API недоступен или заблокирован, `OrderApiService` прозрачно переключается на `./assets/order.json` и применяет те же 4 сценария на клиенте; счёт скачивается и открывается из `./assets/invoice-demo.pdf`. На Docker/VPS и localhost клиент продолжает использовать относительный `/api`. Server CORS разрешает `GET`/`OPTIONS` с `https://glebpavlov.github.io` и localhost-источников.

## Запуск в Docker

Требуется Docker Engine с Compose v2. Образ собирается в два этапа на `node:22-alpine`: в build-стадии выполняются `npm ci` и сборка клиента и сервера, в runtime-стадию попадают только production-зависимости (`express`), собранные артефакты, `data/` и запуск от non-root пользователя `node`. Встроенный `HEALTHCHECK` опрашивает `/api/health`.

```bash
docker compose up -d --build
docker compose ps
curl http://127.0.0.1:3001/api/health
# UI: http://127.0.0.1:3001/
docker compose logs -f
docker compose down
```

Порт контейнера `3000` опубликован только на loopback хоста (`127.0.0.1:3001:3000`) и недоступен снаружи — перед контейнером ставится Nginx. В `docker-compose.yml` заданы `NODE_ENV=production`, `PORT=3000` и `restart: unless-stopped`; учебные данные `data/` встроены в образ. Обновление: `git pull && docker compose up -d --build`.

## API

| Метод и путь | Назначение |
| --- | --- |
| `GET /api/health` | Проверка доступности: `200 { "status": "ok" }` |
| `GET /api/order?scenario=...` | Заявка в выбранном демо-сценарии; без параметра используется `partial_matching` |
| `GET /api/order/invoice` | Потоковая отдача `data/invoice-demo.pdf` с `Content-Type: application/pdf` и `Content-Disposition: attachment; filename="invoice-demo.pdf"` |
| `GET /api/order/invoice?inline=1` | То же, но с `Content-Disposition: inline` для просмотра в браузере |

Неизвестный или повторяющийся `scenario` возвращает `400`:

```json
{
  "error": {
    "code": "INVALID_SCENARIO",
    "message": "Unknown scenario. Use one of the allowedScenarios values.",
    "allowedScenarios": [
      "partial_matching",
      "just_received",
      "all_matched",
      "confirmed_and_paid"
    ]
  }
}
```

Ответ `GET /api/order` имеет форму `OrderResponse`: `{ scenario, order, meta }`. Все денежные суммы хранятся и передаются в копейках (`totalKopecks`, `unitPriceKopecks`, `lineTotalKopecks`); форматирование в рубли выполняет клиент с учётом локали.

## Демо-сценарии и статусы

Статус обработки (`processingStatus`) и статус оплаты (`paymentStatus`) разделены намеренно: счёт может быть уже выставлен, пока заявка ждёт согласования покупателем, а оплата не меняет этап подбора.

**Обработка заявки:** `received` → `matching` → `ready_for_approval` → `confirmed`.

**Оплата:** `unpaid` → `invoice_issued` → `paid`.

**Позиция:** `pending` → `matched`. У ожидающей позиции все ценовые поля равны `null` — она не отображается как бесплатный товар и не входит в итог.

| Сценарий | `processingStatus` | `paymentStatus` | Позиции | `totalKopecks` | `meta` |
| --- | --- | --- | --- | ---: | --- |
| `partial_matching` (по умолчанию) | `matching` | `unpaid` | 9 `matched`, 1 `pending` | `13178600` | 9/1, итог не финальный, действие покупателя не требуется |
| `just_received` | `received` | `unpaid` | 10 `pending` | `0` | 0/10, итог не финальный |
| `all_matched` | `ready_for_approval` | `invoice_issued` | 10 `matched` | `13758600` | 10/0, итог финальный, требуется согласование/оплата |
| `confirmed_and_paid` | `confirmed` | `paid` | 10 `matched` | `13758600` | 10/0, итог финальный, действие покупателя не требуется |

В сценариях `all_matched` и `confirmed_and_paid` позиция №10 «Тройник DN160/110 45°» (4 шт.) получает предложение поставщика: `DEMO-010`, цена `145000` копеек, сумма строки `580000` копеек, срок отгрузки «2-3 рабочих дня после оплаты». Суммы пересчитываются из позиций: 9 подобранных позиций дают `13178600` копеек (131 786 ₽), все 10 — `13758600` копеек (137 586 ₽).

## Интерфейс и клиентская архитектура

- **Обработка и оплата разделены:** временная шкала показывает пройденные, текущий и будущие этапы (`Принята` → `Подбор позиций` → `Готова к согласованию` → `Передана в отгрузку`), а статус оплаты (`Не оплачено` / `Счёт сформирован` / `Оплачено`) вынесен в отдельный визуальный блок.
- **Состояния экрана:** скелетон при загрузке, карточка ошибки с кнопкой «Повторить», пустой результат фильтра с кнопкой «Сбросить фильтры», inline-ошибка в диалоге вопроса менеджеру.
- **i18n:** словари лежат в `client/src/app/core/i18n/locales/ru.ts` и `en.ts`; чтобы добавить язык, достаточно добавить словарь и зарегистрировать локаль в `locale.registry.ts`. Русские названия товаров и данные поставщиков из `order.json` выводятся как есть; в EN-режиме показывается пояснение об учебном русскоязычном каталоге.
- **Тема:** светлая/тёмная, класс `.dark` на `<html>`, выбор сохраняется в `localStorage`, при первом входе учитывается `prefers-color-scheme`.
- **Деньги:** все расчёты идут в целых копейках; `formatRublesFromKopecks` делит копейки на целую и дробную части без floating-point деления и форматирует по правилам активной локали.
- **Обратная связь:** `ToastService` показывает auto-dismiss уведомления при копировании номера, сбросе демо, подтверждении согласования и отправке вопроса менеджеру. В прототипе согласование и вопрос не меняют состояние на сервере.

## Переменные окружения

| Переменная | По умолчанию | Назначение |
| --- | --- | --- |
| `PORT` | `3000` | Порт HTTP-сервера |
| `DATA_DIR` | `<repo>/data` | Директория с `order.json` и `invoice-demo.pdf` |
| `CLIENT_DIST_DIR` | `<repo>/client/dist/client/browser` | Директория собранного Angular для production-раздачи |
| `INVOICE_FILENAME` | `invoice-demo.pdf` | Имя файла в заголовке `Content-Disposition` |

## Тесты и качество

- Сервер: 6 тестовых файлов, 37 тестов — точные суммы и количество позиций во всех 4 сценариях, разделение статусов обработки и оплаты, неизменяемость исходных данных, ошибка `400` на неверный сценарий, заголовки и содержимое PDF (`%PDF-`, `Content-Length`, `attachment`/`inline`), CORS для GitHub Pages/localhost и preflight `OPTIONS`, безопасная загрузка и валидация JSON, конфигурация, SPA-fallback.
- Клиент: 11 тестовых файлов, 38 тестов — форматирование копеек в рубли без float-погрешностей, `I18nService` (переключение RU/EN, сохранение и восстановление из `localStorage`), `ThemeService` (класс `.dark`, сохранение, `prefers-color-scheme`), `ToastService` (автоскрытие и ручное закрытие), `TranslatePipe`, фильтрация и подсчёт позиций, resolver окружения API, статический fallback со всеми 4 сценариями, `OrderApiService` (remote API, таймаут/ошибка, локальный счёт), сценарии `App` и `OrderCabinetComponent`: загрузка/скелетон/ошибка/повтор, итог `131 786,00 ₽`, отсутствие `0 ₽` у ожидающей позиции, пустой фильтр и сброс, `just_received` без счёта, диалоги согласования и вопроса, «Сбросить демо», переключение языка и темы.
- Во всех `tsconfig` включён `strict: true`; запрещены `any`, `@ts-ignore` и небезопасные касты. Публичные типы, сервисы, функции и маршруты сопровождаются двуязычным JSDoc (EN + RU).

## Публикация (production)

Основное демо — статический клиент на GitHub Pages, full-stack API — Docker-контейнер на VPS. Express в production сам раздаёт собранный Angular, поэтому для Docker-варианта нужен один процесс и один порт. Рекомендуемый вариант для Ubuntu 24.04 VPS — Docker Compose за host Nginx.

- **GitHub Pages:** <https://glebpavlov.github.io/b2b-procurement-portal/>
- **Full-stack Docker API:** <https://cabinet.185-230-143-66.sslip.io:9443>

### Вариант A. Ubuntu 24.04 VPS + Docker Compose + Nginx

1. Установить Docker Engine с плагином Compose, Nginx и Certbot.
2. Клонировать репозиторий: `git clone https://github.com/glebpavlov/b2b-procurement-portal.git && cd b2b-procurement-portal`.
3. Собрать и запустить контейнер: `docker compose up -d --build`.
4. Проверить healthcheck: `curl http://127.0.0.1:3001/api/health` и `docker compose ps` (статус `healthy`).
5. Настроить host Nginx на проксирование домена (например, `cabinet.185-230-143-66.sslip.io`) на `http://127.0.0.1:3001`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name cabinet.185-230-143-66.sslip.io;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
```

6. Выпустить HTTPS-сертификат: `sudo certbot --nginx -d cabinet.185-230-143-66.sslip.io` (Certbot добавит `listen 443 ssl` и редирект с HTTP).
7. В firewall оставить открытыми только `22/80/443`: порт `3001` привязан к `127.0.0.1` и наружу не публикуется. SPA-fallback и заголовки PDF уже реализованы в Express, отдельные правила Nginx для них не нужны.
8. Обновление: `git pull && docker compose up -d --build`; логи: `docker compose logs -f`; остановка: `docker compose down`.

Full-stack API-демо (Docker): <https://cabinet.185-230-143-66.sslip.io:9443>

### Вариант B. Node.js напрямую или PaaS

```bash
npm install
npm run build
PORT=3000 npm start
```

Шаги для любого Node-хостинга (Render, Railway, Fly.io и т. п.):

1. Подключить репозиторий; выбрать Node.js `>= 22.12`.
2. Build command: `npm install && npm run build`.
3. Start command: `npm start`.
4. Health check path: `/api/health`; порт берётся из `PORT`, который передаёт хостинг.
5. При необходимости переопределить `DATA_DIR` и `CLIENT_DIST_DIR` (см. таблицу выше).
6. На VPS без Docker процесс можно держать под `systemd`/`pm2` и проксировать Nginx на `http://127.0.0.1:3000`; подробные примеры — в `docs/ARCHITECTURE.md`.

## Ограничения прототипа

- Данные учебные: реквизиты и счёт вымышлены, оплата не проводится.
- Нет базы данных, аутентификации и прав доступа: сценарии формируются в памяти из `data/order.json`, состояние не сохраняется между запросами.
- Демо-сценарий выбирается переключателем в интерфейсе (query-параметр `scenario`); подтверждение согласования и вопрос менеджеру в прототипе показывают тост и не изменяют данные на сервере. В `localStorage` сохраняются только выбранные язык и тема.
- PDF-счёт — статический учебный файл; динамическая генерация счетов не реализована.
- GitHub Actions workflow публикует статический клиент на GitHub Pages; отдельный CI-пайплайн для тестов и серверной сборки пока не добавлен. Контейнеризация (`Dockerfile` + `docker-compose.yml`) реализована.

## Использование AI

AI-ассистент использован для черновика структуры проекта, генерации типов, сценариев, тестов и документации. Все решения проверены разработчиком: код собирается, проходит строгую проверку типов и автоматические тесты, production-режим проверен локальным smoke-тестом.

## Документация

- [README.en.md](README.en.md) — English version.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — архитектура backend, статусная модель, предложение по production-системе и deployment guide.

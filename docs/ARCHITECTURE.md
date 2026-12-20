# Архитектура кабинета покупателя / Order Cabinet Architecture

Документ описывает реализованные backend и Angular-клиент прототипа, статусную модель, контракт API, предложение по production-архитектуре и воспроизводимый сценарий публикации. / This document describes the implemented prototype backend and Angular client, the status model, the API contract, a production architecture proposal, and reproducible deployment steps.

- **Репозиторий / Repository:** <https://github.com/glebpavlov/b2b-procurement-portal>
- **Живое демо (GitHub Pages) / Live demo (GitHub Pages):** <https://glebpavlov.github.io/b2b-procurement-portal/>
- **Full-stack API-демо (Docker, :9443) / Full-stack API demo (Docker, :9443):** <https://cabinet.185-230-143-66.sslip.io:9443>

## 1. Цели и границы

- **Прототип:** показать покупателю заявку, ход обработки, подобранные позиции поставщика, итог по оценённым позициям и дать скачать учебный PDF-счёт. Источник данных — `data/order.json` и `data/invoice-demo.pdf`.
- **Backend-прототип:** Express 5 + TypeScript в строгом режиме, без БД и аутентификации; сценарии формируются в памяти из базового снимка заявки.
- **Production-предложение (раздел 7):** хранение заявок, API, права доступа и работа со счетами для реальной системы.

## 2. Слои backend

```text
HTTP (Express)
  routes/          health.routes.ts, order.routes.ts, invoice.routes.ts
  http/            api-error.ts (формат ошибок), error-handler.ts (404 / error middleware)
        │
        ▼
Application services
  services/        OrderService (репозиторий + сценарий), InvoiceService (поток PDF)
        │
        ├──────────────► data/order.repository.ts
        │                 OrderRepository (интерфейс) ── FileOrderRepository (FS + JSON + валидация)
        ▼
Domain (чистые функции и типы)
  domain/          order.types.ts, order.parser.ts, scenario.registry.ts, order.transformer.ts
```

Принципы SOLID в коде:

- **SRP:** загрузка файла и проверка схемы — в `data/` и `order.parser.ts`; преобразование сценария — в чистом `order.transformer.ts`; HTTP-обработчики только валидируют query и формируют ответ; потоковая отдача PDF — в `InvoiceService` и `invoice.routes.ts`.
- **OCP / DIP:** `OrderService` зависит от интерфейса `OrderRepository`, а не от файловой системы. Новый сценарий добавляется записью в `Record<DemoScenarioId, ScenarioDefinition>` и новым id в `DEMO_SCENARIO_IDS`.
- **Чистота домена:** `transformOrder` и `buildOrderResponse` не читают файлы, не зависят от Express и не мутируют входные данные (возвращают копии позиций, плательщика и счёта).
- **Короткие функции:** каждый шаг (парсинг полей, подсчёт итога, проверка query, маппинг позиции) вынесен в отдельную функцию; вместо вложенных `if/else` используются ранние возвраты и словари.

### Поток запроса `GET /api/order?scenario=...`

1. `createOrderRouter` извлекает `scenario`, проверяет его через `isDemoScenarioId`; при ошибке сразу возвращает `400` с кодом `INVALID_SCENARIO`.
2. `OrderService.getOrder` запрашивает базовый снимок у `FileOrderRepository`.
3. `FileOrderRepository` читает JSON, разбирает его и валидирует через `parseOrderSourceData`; ошибки чтения/JSON/схемы оборачиваются в `OrderRepositoryError`.
4. `buildOrderResponse` находит определение сценария в `SCENARIO_DEFINITIONS`, применяет чистый `transformItems`, пересчитывает `processedCount`, `totalCount` и `totalKopecks`, собирает `meta`.
5. Express сериализует `OrderResponse` в JSON.

## 3. Статусная модель

### 3.1. Статус обработки (`ProcessingStatus`)

| Статус | Что видит покупатель | Кто двигает дальше | Следующий статус |
| --- | --- | --- | --- |
| `received` | Заявка получена, позиции ждут подбора | Менеджер начинает подбор | `matching` |
| `matching` | Идёт подбор товаров поставщиков; часть позиций может ожидать подбора | Менеджер/система подобрали все позиции | `ready_for_approval` |
| `ready_for_approval` | Предложение готово, выставлен счёт; нужно проверить состав и оплатить | Покупатель согласовал предложение | `confirmed` |
| `confirmed` | Заявка подтверждена и передана в работу | — (конечный этап прототипа) | — |

Разрешённые переходы: `received → matching → ready_for_approval → confirmed`. В прототипе статус задаётся сценарием; в production переходы выполняются только через доменные команды с проверкой допустимости (`status-machine`) и записью события в журнал.

### 3.2. Статус оплаты (`PaymentStatus`)

`unpaid → invoice_issued → paid`.

Оплата намеренно не входит в `ProcessingStatus`: покупателю важно понимать одновременно две вещи — на каком этапе обработка и что происходит со счётом. Например, в сценарии `all_matched` заявка ещё требует действия покупателя (`ready_for_approval`), а счёт уже выставлен (`invoice_issued`).

### 3.3. Статус позиции (`ItemStatus`)

`pending → matched`. Пока позиция `pending`, ее поля `supplierName`, `supplierSku`, `unitPriceKopecks`, `lineTotalKopecks`, `shippingEta` равны `null`. В итог (`totalKopecks`) попадают только `matched`-позиции, поэтому отсутствие предложения не выглядит как бесплатный товар или ошибка.

### 3.4. Флаг действия покупателя

`meta.requiresCustomerAction = true`, когда `processingStatus === 'ready_for_approval'` или (`processingStatus === 'confirmed'` и `paymentStatus !== 'paid'`). Остальные случаи — `false`.

### 3.5. Демо-сценарии

| `scenario` | `processingStatus` | `paymentStatus` | `processedCount / totalCount` | `totalKopecks` | `meta.matchedCount / pendingCount` | `isTotalFinal` | `requiresCustomerAction` |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| `partial_matching` | `matching` | `unpaid` | 9 / 10 | 13178600 | 9 / 1 | false | false |
| `just_received` | `received` | `unpaid` | 0 / 10 | 0 | 0 / 10 | false | false |
| `all_matched` | `ready_for_approval` | `invoice_issued` | 10 / 10 | 13758600 | 10 / 0 | true | true |
| `confirmed_and_paid` | `confirmed` | `paid` | 10 / 10 | 13758600 | 10 / 0 | true | false |

Детали преобразований:

- `partial_matching`: позиции и примечание берутся из `data/order.json` без изменений.
- `just_received`: все 10 позиций переводятся в `pending` с обнулёнными (null) полями предложения; итог 0.
- `all_matched` и `confirmed_and_paid`: позиция №10 «Тройник DN160/110 45°», 4 шт., получает `supplierName: "Тройник ПВХ для наружной канализации DN160/110, 45°"`, `supplierSku: "DEMO-010"`, `unitPriceKopecks: 145000`, `lineTotalKopecks: 580000` (145000 × 4), `shippingEta: "2-3 рабочих дня после оплаты"`, `status: "matched"`.
- Копеечная арифметика: суммы хранятся как целые числа копеек; `lineTotalKopecks = unitPriceKopecks * quantity`, `totalKopecks = Σ lineTotalKopecks` только по `matched`-позициям.

## 4. Контракт API

CORS: middleware `server/src/http/cors.middleware.ts` применяется к `/api/*` и разрешает `GET, OPTIONS` для origin `https://glebpavlov.github.io` и localhost-источников (`http(s)://localhost:<port>`, `http(s)://127.0.0.1:<port>`). Разрешённые заголовки — `Content-Type`; preflight `OPTIONS` получает `204`, ответы содержат `Access-Control-Allow-Origin` и `Vary: Origin`. Для остальных origin CORS-заголовки не выставляются.

### `GET /api/health`

`200 OK` → `{ "status": "ok" }`.

### `GET /api/order?scenario=<DemoScenarioId>`

- Без `scenario` используется `partial_matching`.
- `200 OK` → `OrderResponse`:

```jsonc
{
  "scenario": "partial_matching",
  "order": {
    "number": "853933",
    "processingStatus": "matching",
    "paymentStatus": "unpaid",
    "processedCount": 9,
    "totalCount": 10,
    "currency": "RUB",
    "totalKopecks": 13178600,
    "payer": { "name": "...", "inn": "...", "kpp": "...", "address": "...", "email": "...", "isFictional": true, "note": "..." },
    "invoice": { "number": "DEMO-853933", "filename": "invoice-demo.pdf", "url": "/materials/invoice-demo.pdf", "isTraining": true, "note": "..." },
    "items": [
      {
        "id": 1,
        "clientName": "...",
        "supplierName": "...",
        "supplierSku": "DEMO-001",
        "quantity": 8,
        "unit": "шт.",
        "unitPriceKopecks": 203800,
        "lineTotalKopecks": 1630400,
        "shippingEta": "2-3 рабочих дня после оплаты",
        "status": "matched"
      }
    ],
    "processingNote": "..."
  },
  "meta": {
    "matchedCount": 9,
    "pendingCount": 1,
    "isTotalFinal": false,
    "requiresCustomerAction": false
  }
}
```

- `400 Bad Request` при неизвестном, пустом или повторяющемся параметре:

```json
{
  "error": {
    "code": "INVALID_SCENARIO",
    "message": "Unknown scenario. Use one of the allowedScenarios values.",
    "allowedScenarios": ["partial_matching", "just_received", "all_matched", "confirmed_and_paid"]
  }
}
```

### `GET /api/order/invoice[?inline=1]`

- `200 OK`, тело — поток `data/invoice-demo.pdf`.
- Заголовки: `Content-Type: application/pdf`, `Content-Length: <размер файла>`, `Cache-Control: no-store`, `Content-Disposition: attachment; filename="invoice-demo.pdf"` (или `inline; ...` при `inline=1`).
- Отсутствие файла → `404 { "error": { "code": "INVOICE_NOT_FOUND", ... } }`.

### Ошибки и 404

- Неизвестный `/api/*` маршрут → `404` JSON `{ "error": { "code": "NOT_FOUND", "message": "..." } }`.
- Ошибка чтения/валидации заявки → `500 { "error": { "code": "ORDER_DATA_UNAVAILABLE", ... } }`.
- Прочие исключения → `500 { "error": { "code": "INTERNAL_ERROR", ... } }` без утечки stack trace.

## 5. Валидация данных

`parseOrderSourceData(input: unknown)` в `server/src/domain/order.parser.ts` не использует `any` и небезопасные касты: вход проверяется через `typeof`, `Array.isArray`, `Number.isInteger` и type guards. Проверяются:

- строковые поля верхнего уровня, `payer`, `invoice`;
- допустимые значения `paymentStatus` (`unpaid | invoice_issued | paid`) и `status` позиции (`matched | pending`);
- целые неотрицательные суммы и количества, nullable-поля предложения поставщика;
- `currency === 'RUB'`.

Любое нарушение даёт `InvalidOrderDataError` с путём поля (например, `items[0].status`), которое `FileOrderRepository` оборачивает в `OrderRepositoryError`.

## 6. Клиентская архитектура (реализовано)

Клиент — Angular 21 standalone-компоненты с `ChangeDetectionStrategy.OnPush`, Signals и Tailwind CSS 4 (классовый `dark`-режим). Сборка использует `@angular/build`, тесты — `vitest` + `jsdom`.

```text
client/public/assets/{order.json,invoice-demo.pdf} # встроенный fallback для GitHub Pages
client/src/app/
├── app.ts / app.html                      # корневая оболочка → OrderCabinetComponent
├── app.config.ts                          # provideHttpClient()
├── core/
│   ├── api/
│   │   ├── order-api.config.ts            # resolver окружения: GitHub Pages → Docker API, иначе /api
│   │   ├── order-api.service.ts           # HttpClient, timeout 2.5 с, fallback, сигнальные URL счёта
│   │   ├── local-order.service.ts         # загрузка ./assets/order.json для fallback
│   │   ├── local-order.parser.ts          # строгая валидация встроенного JSON
│   │   ├── local-scenario.registry.ts     # те же 4 сценария на клиенте
│   │   └── local-order.transformer.ts     # чистые пересчёты итога и meta
│   ├── models/order.models.ts             # строгие типы ответа API и OrderSourceData
│   ├── models/order-view.models.ts        # view-модели: LoadState, фильтры, диалоги, тосты
│   ├── i18n/
│   │   ├── i18n.types.ts                  # Locale, TranslationKey, TranslationParams
│   │   ├── locale.registry.ts             # Record<Locale, LocaleDefinition>, isLocale
│   │   ├── translate.pipe.ts              # impure TranslatePipe поверх I18nService
│   │   └── locales/{ru,en}.ts             # словари; ключи EN проверяются типом по словарю RU
│   └── services/
│       ├── i18n.service.ts                # Signals + localStorage, document.lang
│       ├── theme.service.ts               # Signals + localStorage + prefers-color-scheme + .dark
│       └── toast.service.ts               # Signals, авто-скрытие по таймеру
├── shared/
│   ├── components/modal-dialog/           # оболочка модального окна (backdrop, Escape)
│   ├── components/toast-container/        # фиксированный стек тостов
│   └── utils/
│       ├── currency.util.ts               # formatRublesFromKopecks без float-деления
│       ├── order-filter.util.ts           # чистые фильтрация и подсчёт позиций
│       ├── status-presentation.util.ts    # lookup-словари статусов и шагов, next-action
│       ├── interpolate.util.ts / storage.util.ts / dom.util.ts / clipboard.util.ts
└── features/order-cabinet/
    ├── order-cabinet.component.*          # оркестрация загрузки, сценариев, диалогов, тостов
    └── components/
        ├── cabinet-header/                # бренд, номер заявки + копирование, RU/EN, тема, reset
        ├── scenario-switcher/             # 4 сценария, disabled во время загрузки
        ├── order-skeleton/                # скелетон загрузки
        ├── status-overview/               # шкала обработки (4 шага) + блок оплаты
        ├── payment-status-card/           # отдельный контур оплаты
        ├── next-action-card/              # «Что дальше» + флаг requiresCustomerAction
        ├── order-summary-card/            # прогресс, итог, пояснение, счёт PDF, действия
        ├── payer-card/                    # реквизиты плательщика, пометка isFictional
        ├── order-items/                   # поиск, фильтр, таблица ≥ lg / карточки < lg
        ├── confirm-approval-dialog/       # частичное/полное согласование
        └── question-dialog/               # вопрос менеджеру с inline-валидацией
```

Ключевые решения:

- **API и fallback:** `resolveOrderApiEnvironment` определяет стратегию по `location.hostname`. На `glebpavlov.github.io` `OrderApiService` запрашивает `https://cabinet.185-230-143-66.sslip.io:9443/api/order` с `timeout` 2.5 с; при сетевой ошибке, CORS-блокировке или таймауте он переключает сигнал источника на `static`, загружает `./assets/order.json` через `LocalOrderService` и применяет `LOCAL_SCENARIO_DEFINITIONS` — те же 4 сценария и те же копеечные суммы, что на сервере. После перехода на static переключение сценариев идёт локально и мгновенно; ссылки счёта становятся `./assets/invoice-demo.pdf`. На Docker/VPS и localhost `apiBaseUrl` остаётся относительным `/api`, а счёт отдаётся через `/api/order/invoice` (`?inline=1`). `OrderSummaryCardComponent` читает сигнальные `invoiceDownloadUrl`/`invoiceInlineUrl`, поэтому ссылки обновляются при смене источника.
- **Копии учебных данных:** `data/order.json` и `data/invoice-demo.pdf` продублированы в `client/public/assets/`, Angular копирует `public/**/*` в сборку; на GitHub Pages они доступны как `./assets/order.json` и `./assets/invoice-demo.pdf`.
- **Два контура статусов:** `StatusOverviewComponent` строит шаги через `buildProcessingSteps`, а `PaymentStatusCardComponent` рендерит оплату отдельной карточкой с собственной цветовой шкалой (`unpaid` / `invoice_issued` / `paid`).
- **Ожидающие позиции:** `OrderItemsComponent` показывает для `status === 'pending'` прочерк `—`, бейдж «Ожидает подбора» и подпись «Не включено в счёт»; цена `null` форматируется в `—`, поэтому позиция никогда не выглядит бесплатной. На ширине `< lg` вместо таблицы используются карточки, чтобы длинные русские названия переносились без горизонтального скролла на 375px.
- **i18n:** `I18nService` хранит активную локаль в сигнале, сохраняет её в `localStorage` (`order-cabinet.locale`), обновляет `document.documentElement.lang`. `TranslationKey` выводится из словаря RU, поэтому неполный словарь EN не скомпилируется. Новый язык = файл словаря + запись в `LOCALE_REGISTRY` + код в `SUPPORTED_LOCALES`. Сырые названия товаров и реквизиты из `order.json` не переводятся; в EN-режиме выводится примечание о русскоязычном учебном каталоге.
- **Тема:** `ThemeService` хранит выбор в `localStorage` (`order-cabinet.theme`), при отсутствии выбора читает `prefers-color-scheme`, переключает класс `dark` на `<html>` (Tailwind `@custom-variant dark (&:where(.dark, .dark *))`) и `color-scheme`.
- **Деньги:** `formatRublesFromKopecks(kopecks, locale)` форматирует целые копейки через `Intl.NumberFormat` для группировки и `formatToParts` для разделителей/символа, разделяя рубли и дробную часть без деления с плавающей точкой; `null` даёт `—`.
- **Состояния:** скелетон при загрузке, карточка ошибки с повтором активного сценария, пустой результат фильтра со сбросом, inline-валидация вопроса менеджеру, «Сбросить демо» возвращает `partial_matching` и показывает тост.
- **Прототипные действия:** подтверждение согласования и отправка вопроса менеджеру валидируются на клиенте и завершаются тостом, не меняя данные на сервере. В `localStorage` хранятся только язык и тема.

## 7. Production-архитектура backend (предложение)

Для реальной системы прототип расширяется следующими компонентами:

1. **Хранилище:** PostgreSQL. Таблицы: `companies` (реквизиты плательщика), `orders` (`number`, `company_id`, `processing_status`, `payment_status`, `currency`, `total_kopecks`, `created_at`, `updated_at`), `order_items` (`order_id`, `client_name`, `quantity`, `unit`, `status`, `supplier_name`, `supplier_sku`, `unit_price_kopecks`, `line_total_kopecks`, `shipping_eta`, `position`), `order_status_events` (аудит переходов: `from`, `to`, `actor_id`, `reason`, `created_at`), `invoices` (`order_id`, `number`, `filename`, `storage_key`, `is_training`, `issued_at`), `users` (привязка к компании, роль).
2. **Доменный слой:** те же чистые функции пересчёта сумм и переходов статусов; переходы валидируются по матрице допустимых переходов и пишутся в `order_status_events` в одной транзакции с изменением заявки. Итог всегда пересчитывается из `matched`-позиций; `pending` не имеет цены.
3. **API:** REST `/api/orders`, `/api/orders/:id`, `/api/orders/:id/approve`, `/api/orders/:id/invoice` (стриминг из объектного хранилища или генерация PDF), `/api/orders/:id/pay` (интеграция с платёжным провайдером через вебхуки). Идемпотентность команд через `Idempotency-Key`.
4. **Права доступа:** аутентификация покупателей (сессии/JWT), роли `customer`, `manager`, `accountant`, `admin`; покупатель видит только заявки своей компании (`company_id` из сессии), менеджер обновляет подбор, бухгалтер выставляет счёт. Проверка прав — на уровне сервисов, а не только UI.
5. **Счета:** PDF-файлы в S3-совместимом хранилище, выдача через подписанные короткоживущие URL или проксируемый поток; для юридически значимых счетов — генерация с УКЭП и журналом версий.
6. **Эксплуатация:** валидация конфигурации на старте, структурированные логи с `requestId`, health/readiness probes, метрики, rate limiting, HTTPS, резервные копии БД, миграции.

## 8. Deployment guide (прототип)

### 8.1. Локальный production-запуск

```bash
npm install
npm run build
PORT=3000 npm start
# Проверка:
curl http://localhost:3000/api/health
curl "http://localhost:3000/api/order?scenario=all_matched"
curl -I http://localhost:3000/api/order/invoice
# UI кабинета: http://localhost:3000/ (сценарии, i18n, тема, позиции, диалоги)
```

Express раздаёт `client/dist/client/browser` (переопределяется `CLIENT_DIST_DIR`) и обрабатывает SPA-fallback: любой GET не к `/api/*` возвращает `index.html`. Если директории сборки клиента нет, статика не монтируется и некорневые маршруты получают JSON `404`.

### 8.2. GitHub Pages

Основное живое демо: <https://glebpavlov.github.io/b2b-procurement-portal/> — статический Angular-клиент, публикуемый workflow `.github/workflows/deploy-pages.yml` при push в `main` или вручную через `workflow_dispatch`.

Workflow выполняет:

1. `actions/checkout` и `actions/setup-node` с Node.js 22 и кэшем npm.
2. `npm ci` в корне workspace.
3. `npm run build:gh-pages --workspace=client` → `ng build --configuration production --base-href /b2b-procurement-portal/`.
4. `actions/configure-pages`, `actions/upload-pages-artifact` с путём `client/dist/client/browser`.
5. `actions/deploy-pages` в окружение `github-pages`.

```bash
npm run build:gh-pages --workspace=client
# Проверка результата:
ls client/dist/client/browser
# index.html содержит <base href="/b2b-procurement-portal/">
# assets/order.json и assets/invoice-demo.pdf скопированы из client/public/assets
```

На GitHub Pages клиент сначала обращается к `https://cabinet.185-230-143-66.sslip.io:9443/api` с таймаутом 2.5 с. Если API недоступен или заблокирован CORS/сетью, он прозрачно переходит на статические `./assets/order.json` и `./assets/invoice-demo.pdf` с теми же 4 сценариями и суммами. Server CORS разрешает `GET`/`OPTIONS` с `https://glebpavlov.github.io`. Docker/VPS и localhost продолжают использовать относительный `/api`, а Docker-образ по-прежнему раздаёт и API, и собранный Angular.

### 8.3. Docker / Docker Compose

В репозитории есть `.dockerignore`, multi-stage `Dockerfile` на `node:22-alpine` и `docker-compose.yml`.

- **Build-стадия:** копирует манифесты workspace, выполняет `npm ci`, затем копирует исходники и запускает `npm run build` (сборка Angular и `tsc` сервера).
- **Runtime-стадия:** копирует только `package.json`, `package-lock.json`, `server/package.json`, `client/package.json` (нужен npm для workspace), `server/dist`, `client/dist` и `data/`; устанавливает только production-зависимости сервера через `npm ci --omit=dev --workspace=server`; запускает процесс от non-root пользователя `node`.
- **Порт и healthcheck:** `EXPOSE 3000`, `HEALTHCHECK` каждые 30 секунд опрашивает `http://127.0.0.1:3000/api/health` встроенным `fetch` Node.js.
- **Compose:** сервис `cabinet` собирается из `.`, имеет `restart: unless-stopped`, `NODE_ENV=production`, `PORT=3000` и публикует порт только на loopback хоста: `127.0.0.1:3001:3000`. Наружу порт 3001 не открывается — его использует host Nginx.

```bash
docker compose config          # проверка конфигурации
docker compose up -d --build   # сборка и запуск
docker compose ps              # статус и healthy
curl http://127.0.0.1:3001/api/health
curl -I http://127.0.0.1:3001/api/order/invoice
docker compose logs -f
docker compose down
```

### 8.4. Переменные окружения

| Переменная | По умолчанию | Описание |
| --- | --- | --- |
| `PORT` | `3000` | Порт HTTP-сервера |
| `DATA_DIR` | `<repo>/data` | Директория с `order.json` и `invoice-demo.pdf` |
| `CLIENT_DIST_DIR` | `<repo>/client/dist/client/browser` | Собранная статика Angular |
| `INVOICE_FILENAME` | `invoice-demo.pdf` | Имя файла в `Content-Disposition` |

### 8.5. Публикация на PaaS

1. Репозиторий на GitHub → новый Web Service (Render/Railway/Fly.io и т. п.).
2. Node.js `>= 22.12`.
3. Build Command: `npm install && npm run build`.
4. Start Command: `npm start`.
5. Health Check Path: `/api/health`.
6. Порт не задаётся вручную — платформа передаёт `PORT`; HTTPS-сертификат обеспечивает платформа.

### 8.6. Ubuntu 24.04 VPS + Docker Compose + host Nginx + HTTPS

Целевая схема для домена `cabinet.185-230-143-66.sslip.io` (в демо full-stack API опубликован на порту `9443`: <https://cabinet.185-230-143-66.sslip.io:9443>): контейнер слушает только `127.0.0.1:3001` на хосте, Nginx принимает публичный трафик на `80/443` (или `9443` в зависимости от конфигурации домена) и проксирует его внутрь.

1. Установить Docker Engine с плагином Compose, Nginx и Certbot на Ubuntu 24.04.
2. Клонировать репозиторий и запустить стек:

```bash
git clone https://github.com/glebpavlov/b2b-procurement-portal.git
cd b2b-procurement-portal
docker compose up -d --build
docker compose ps
curl http://127.0.0.1:3001/api/health
```

3. Создать конфигурацию Nginx (`/etc/nginx/sites-available/order-cabinet`):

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

```bash
sudo ln -s /etc/nginx/sites-available/order-cabinet /etc/nginx/sites-enabled/order-cabinet
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d cabinet.185-230-143-66.sslip.io
```

4. Certbot добавит `listen 443 ssl`, сертификаты Let's Encrypt и редирект с HTTP на HTTPS. В firewall (UFW) открыть только `22/80/443`; порт `3001` уже привязан к `127.0.0.1` и снаружи недоступен.
5. Обновление: `git pull && docker compose up -d --build`. Логи: `docker compose logs -f`. SPA-fallback и заголовки PDF уже реализованы в Express, отдельные правила Nginx для них не нужны.

Без Docker процесс можно держать под `systemd` или `pm2` с `PORT=3000` и `NODE_ENV=production`, проксируя Nginx на `http://127.0.0.1:3000`.

### 8.7. CI-проверки перед публикацией

```bash
npm run typecheck
npm test
npm run build
npm run build:gh-pages --workspace=client
docker compose config
```

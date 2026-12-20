# Customer Order Cabinet — B2B prototype

A prototype customer cabinet for a trading company: the buyer can see their request, processing stages, matched supplier items, the total for priced items, and download a training PDF invoice. All data and documents are fictional training materials and are not intended for real payments.

The repository uses npm workspaces with two packages: `server/` (Express + TypeScript API) and `client/` (Angular 21 standalone components, Signals, Tailwind CSS).

- **Repository:** <https://github.com/glebpavlov/b2b-procurement-portal>
- **Live demo (GitHub Pages):** <https://glebpavlov.github.io/b2b-procurement-portal/>
- **Full-stack API demo (Docker, :9443):** <https://cabinet.185-230-143-66.sslip.io:9443>

## Implemented features

- **Backend:** strict domain types, safe `data/order.json` loading and validation, 4 demo scenarios, REST API, streamed invoice PDF, production Angular static hosting with SPA fallback. CORS allows `GET`/`OPTIONS` from GitHub Pages and localhost.
- **GitHub Pages:** static build with `base-href /b2b-procurement-portal/`; the client first calls the Docker API with a 2.5 s timeout and transparently falls back to `assets/order.json` and `assets/invoice-demo.pdf` with the same 4 scenarios when the API is unavailable.
- **Cabinet UI:** header with order number and copy action, `RU`/`EN` language and theme toggles, training-data banner, 4-scenario switcher, and "Reset demo".
- **Two status contours:** 4-step processing timeline plus a visually separate payment status block, and a "What happens next" callout describing any required customer action.
- **Summary and invoice:** matching progress, total for priced items only with an explanation, "Download invoice (PDF)" and "Open PDF" actions (disabled until items are matched), and a payer card with a fictional-details notice.
- **Order items:** search by customer name/supplier/SKU, status filter tabs with counts, desktop table and mobile cards, explicit mapping between requested and matched items. Pending items show `—` for prices and an "Not included in the invoice" label (never rendered as `0 ₽`).
- **Dialogs and notifications:** partial/full approval confirmation, manager question with inline validation, auto-dismiss toasts, loading skeleton, error state with retry, and empty filter state with reset.
- **i18n and theme:** extensible locale registry (`ru`, `en`), signal-based `I18nService` with `localStorage` and `TranslatePipe`; signal-based `ThemeService` with `.dark` class, `localStorage`, and `prefers-color-scheme` fallback. Money is formatted from integer kopecks without floating-point division.
- **Tests:** server unit/integration tests (`vitest` + `supertest`) and client unit/integration tests (`vitest` + `jsdom`).

## Stack

| Layer | Technologies |
| --- | --- |
| Backend | Node.js 22+, Express 5, TypeScript 5.9 (strict), `tsx` for dev, `vitest` + `supertest` |
| Frontend | Angular 21 (standalone, Signals), TypeScript 5.9 (strict), Tailwind CSS 4, `vitest` + `jsdom` |
| Build | npm workspaces, `tsc` for server, `@angular/build` for client |
| Production | Express serves `/api/*` and built Angular static files on port `3000` |

## Project structure

```text
.
├── Dockerfile                # multi-stage node:22-alpine image (build + production runtime)
├── docker-compose.yml        # loopback-only publish 127.0.0.1:3001 -> 3000
├── .dockerignore
├── .github/workflows/
│   └── deploy-pages.yml      # GitHub Actions: build and deploy the client to GitHub Pages
├── data/                     # source training data (order.json, invoice-demo.pdf, etc.)
├── docs/ARCHITECTURE.md      # architecture, status model, Docker/deployment guide
├── server/
│   ├── src/
│   │   ├── config.ts         # PORT, DATA_DIR, CLIENT_DIST_DIR, INVOICE_FILENAME
│   │   ├── app.ts            # Express app assembly, static hosting and SPA fallback
│   │   ├── server.ts         # production/dev entry point
│   │   ├── domain/           # types, runtime validation, scenario registry, pure transformer
│   │   ├── data/             # FileOrderRepository (reads and validates order.json)
│   │   ├── services/         # OrderService, InvoiceService
│   │   ├── routes/           # health, order, invoice
│   │   └── http/             # API error envelope and error handler
│   ├── tests/                # vitest + supertest
│   └── vitest.config.ts
├── client/
│   ├── proxy.conf.json       # /api -> http://localhost:3000 in dev
│   ├── public/assets/        # order.json and invoice-demo.pdf for the GitHub Pages fallback
│   ├── src/app/
│   │   ├── app.ts            # root shell rendering OrderCabinetComponent
│   │   ├── core/
│   │   │   ├── api/          # OrderApiService, environment resolver, local scenarios
│   │   │   ├── models/       # API response types and view models
│   │   │   ├── i18n/         # ru/en locales, locale registry, TranslatePipe
│   │   │   └── services/     # I18nService, ThemeService, ToastService
│   │   ├── shared/
│   │   │   ├── components/   # modal-dialog, toast-container
│   │   │   └── utils/        # ruble formatting, filtering, status mapping, storage
│   │   └── features/order-cabinet/
│   │       ├── order-cabinet.component.*
│   │       └── components/   # header, scenario switcher, status overview,
│   │                         # payment, next action, summary, payer, items,
│   │                         # approval/question dialogs, skeleton
│   ├── src/testing/          # all-scenario mocks and DOM test helpers
│   └── angular.json
└── package.json              # root dev / build / test / start / typecheck scripts
```

## Quick start

Requirements: Node.js `>= 22.12.0`, npm `>= 10`.

```bash
npm install

# Dev mode: Express on :3000 and Angular dev-server on :4200 proxying /api -> :3000
npm run dev

# Production build and run on http://localhost:3000
npm run build
npm start
```

Verification:

```bash
npm run typecheck   # strict type checks for server + client
npm test            # vitest server (37 tests) + vitest client (38 tests)
npm run build       # tsc server + ng build client
npm run build:gh-pages --workspace=client  # static GitHub Pages build
```

## Root scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Runs `tsx watch server/src/server.ts` and `ng serve` concurrently (`/api` proxy is configured in `client/proxy.conf.json`) |
| `npm run build` | Builds the server into `server/dist` and the client into `client/dist/client/browser` |
| `npm test` | Runs server and client tests |
| `npm run typecheck` | Type-checks server, server tests, and client |
| `npm start` | Runs the built server: API and Angular static files on one port (`PORT`, default `3000`) |

## GitHub Pages

The static client is published by `.github/workflows/deploy-pages.yml` on pushes to `main` (or manually via `workflow_dispatch`). The workflow runs `npm run build:gh-pages --workspace=client`, uses `base-href /b2b-procurement-portal/`, and uploads `client/dist/client/browser`.

```bash
npm run build:gh-pages --workspace=client
# Output: client/dist/client/browser
```

On `glebpavlov.github.io`, the client first requests `https://cabinet.185-230-143-66.sslip.io:9443/api` with a 2.5 s timeout. If the API is unavailable or blocked, `OrderApiService` transparently switches to `./assets/order.json` and applies the same 4 scenarios on the client; the invoice is downloaded and previewed from `./assets/invoice-demo.pdf`. Docker/VPS and localhost keep using relative `/api`. Server CORS allows `GET`/`OPTIONS` from `https://glebpavlov.github.io` and localhost origins.

## Running with Docker

Requires Docker Engine with Compose v2. The image is built in two stages on `node:22-alpine`: the build stage runs `npm ci` and builds the client and server; the runtime stage contains only production dependencies (`express`), built artifacts, `data/`, and runs as the non-root `node` user. A built-in `HEALTHCHECK` polls `/api/health`.

```bash
docker compose up -d --build
docker compose ps
curl http://127.0.0.1:3001/api/health
# UI: http://127.0.0.1:3001/
docker compose logs -f
docker compose down
```

Container port `3000` is published only on the host loopback (`127.0.0.1:3001:3000`) and is not exposed externally — Nginx sits in front of it in production. `docker-compose.yml` sets `NODE_ENV=production`, `PORT=3000`, and `restart: unless-stopped`; training data under `data/` is baked into the image. Update with `git pull && docker compose up -d --build`.

## API

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Liveness check: `200 { "status": "ok" }` |
| `GET /api/order?scenario=...` | Order for the selected demo scenario; defaults to `partial_matching` |
| `GET /api/order/invoice` | Streams `data/invoice-demo.pdf` with `Content-Type: application/pdf` and `Content-Disposition: attachment; filename="invoice-demo.pdf"` |
| `GET /api/order/invoice?inline=1` | Same PDF with `Content-Disposition: inline` for browser preview |

An unknown or repeated `scenario` returns `400`:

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

`GET /api/order` returns an `OrderResponse` envelope: `{ scenario, order, meta }`. All monetary values are stored and transmitted in kopecks (`totalKopecks`, `unitPriceKopecks`, `lineTotalKopecks`); the client formats rubles according to the active locale.

## Demo scenarios and statuses

Processing status (`processingStatus`) and payment status (`paymentStatus`) are intentionally separate: an invoice can be issued while the request still awaits customer approval, and payment does not change the matching stage.

**Processing:** `received` → `matching` → `ready_for_approval` → `confirmed`.

**Payment:** `unpaid` → `invoice_issued` → `paid`.

**Item:** `pending` → `matched`. A pending item has `null` price fields — it is never presented as a free product and is excluded from the total.

| Scenario | `processingStatus` | `paymentStatus` | Items | `totalKopecks` | `meta` |
| --- | --- | --- | --- | ---: | --- |
| `partial_matching` (default) | `matching` | `unpaid` | 9 `matched`, 1 `pending` | `13178600` | 9/1, total not final, no customer action required |
| `just_received` | `received` | `unpaid` | 10 `pending` | `0` | 0/10, total not final |
| `all_matched` | `ready_for_approval` | `invoice_issued` | 10 `matched` | `13758600` | 10/0, total final, customer approval/payment required |
| `confirmed_and_paid` | `confirmed` | `paid` | 10 `matched` | `13758600` | 10/0, total final, no customer action required |

In `all_matched` and `confirmed_and_paid`, item #10 "Тройник DN160/110 45°" (qty 4) gets a supplier offer: `DEMO-010`, unit price `145000` kopecks, line total `580000` kopecks, ETA "2-3 рабочих дня после оплаты". Totals are recomputed from items: 9 matched items give `13178600` kopecks (131,786 ₽), all 10 give `13758600` kopecks (137,586 ₽).

## UI and client architecture

- **Processing and payment are separate:** the timeline shows completed, current, and upcoming stages (`Received` → `Matching items` → `Ready for approval` → `Handed over for shipment`), while payment status (`Unpaid` / `Invoice issued` / `Paid`) lives in a distinct visual block.
- **Screen states:** loading skeleton, error card with retry, empty filter result with reset, and inline validation in the manager question dialog.
- **i18n:** dictionaries live in `client/src/app/core/i18n/locales/ru.ts` and `en.ts`; adding a language requires only a new dictionary and registry entry in `locale.registry.ts`. Raw Russian product names and supplier data from `order.json` are shown intact; EN mode adds a subtle note that catalog data comes from the Russian training dataset.
- **Theme:** light/dark via the `.dark` class on `<html>`, persisted in `localStorage`, with `prefers-color-scheme` on first visit.
- **Money:** all arithmetic uses integer kopecks; `formatRublesFromKopecks` splits whole rubles and fraction without floating-point division and formats per active locale.
- **Feedback:** `ToastService` shows auto-dismiss notifications for copying the order number, resetting the demo, confirming approval, and sending a manager question. Approval and questions stay client-side in the prototype and do not mutate server data.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `DATA_DIR` | `<repo>/data` | Directory containing `order.json` and `invoice-demo.pdf` |
| `CLIENT_DIST_DIR` | `<repo>/client/dist/client/browser` | Built Angular directory served in production |
| `INVOICE_FILENAME` | `invoice-demo.pdf` | Filename used in the `Content-Disposition` header |

## Tests and quality

- Server: 6 test files, 37 tests — exact totals and item counts across all 4 scenarios, processing/payment status separation, source immutability, `400` on invalid scenarios, PDF headers and bytes (`%PDF-`, `Content-Length`, `attachment`/`inline`), CORS for GitHub Pages/localhost and `OPTIONS` preflight, safe JSON loading and validation, config parsing, SPA fallback.
- Client: 11 test files, 38 tests — floating-point-safe kopeck-to-ruble formatting, `I18nService` (RU/EN switching, persistence and restore), `ThemeService` (`.dark` class, persistence, `prefers-color-scheme`), `ToastService` (auto-dismiss and manual close), `TranslatePipe`, filtering/counting, API environment resolver, static fallback for all 4 scenarios, `OrderApiService` (remote API, timeout/error, local invoice), and `App`/`OrderCabinetComponent` flows: loading/skeleton/error/retry, `131,786.00 ₽` total, no zero price for the pending item, empty filter and reset, `just_received` without invoice, approval/question dialogs, "Reset demo", language and theme switching.
- All `tsconfig` files enable `strict: true`; `any`, `@ts-ignore`, and unsafe casts are not used. Public types, services, functions, and routes carry bilingual JSDoc (EN + RU).

## Deployment (production)

The primary demo is the static client on GitHub Pages; the full-stack API runs in a Docker container on the VPS. In production Express serves the built Angular app itself, so the Docker setup needs only one process and one port. The recommended setup for an Ubuntu 24.04 VPS is Docker Compose behind host Nginx.

- **GitHub Pages:** <https://glebpavlov.github.io/b2b-procurement-portal/>
- **Full-stack Docker API:** <https://cabinet.185-230-143-66.sslip.io:9443>

### Option A. Ubuntu 24.04 VPS + Docker Compose + Nginx

1. Install Docker Engine with the Compose plugin, Nginx, and Certbot.
2. Clone the repository: `git clone https://github.com/glebpavlov/b2b-procurement-portal.git && cd b2b-procurement-portal`.
3. Build and start the container: `docker compose up -d --build`.
4. Verify health: `curl http://127.0.0.1:3001/api/health` and `docker compose ps` (status `healthy`).
5. Configure host Nginx to proxy the domain (for example, `cabinet.185-230-143-66.sslip.io`) to `http://127.0.0.1:3001`:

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

6. Issue the HTTPS certificate: `sudo certbot --nginx -d cabinet.185-230-143-66.sslip.io` (Certbot adds `listen 443 ssl` and the HTTP-to-HTTPS redirect).
7. Keep only `22/80/443` open in the firewall: port `3001` binds to `127.0.0.1` and is not published externally. SPA fallback and PDF headers are handled by Express, so no extra Nginx rules are needed.
8. Update with `git pull && docker compose up -d --build`; tail logs with `docker compose logs -f`; stop with `docker compose down`.

Full-stack API demo (Docker): <https://cabinet.185-230-143-66.sslip.io:9443>

### Option B. Node.js directly or PaaS

```bash
npm install
npm run build
PORT=3000 npm start
```

Steps for any Node hosting provider (Render, Railway, Fly.io, etc.):

1. Connect the repository; select Node.js `>= 22.12`.
2. Build command: `npm install && npm run build`.
3. Start command: `npm start`.
4. Health check path: `/api/health`; the port comes from `PORT` supplied by the provider.
5. Override `DATA_DIR` / `CLIENT_DIST_DIR` if needed (see the table above).
6. On a VPS without Docker the process can run under `systemd`/`pm2` and Nginx can proxy to `http://127.0.0.1:3000`; see `docs/ARCHITECTURE.md` for detailed examples.

## Prototype limitations

- All data is fictional training data; no real payments are processed.
- No database, authentication, or authorization: scenarios are derived in memory from `data/order.json` and state is not persisted across requests.
- The demo scenario is selected in the UI (via the `scenario` query parameter); approval confirmation and manager questions only show a toast and do not change server data in the prototype. Only language and theme preferences are stored in `localStorage`.
- The PDF invoice is a static training file; dynamic invoice generation is not implemented.
- The GitHub Actions workflow publishes the static client to GitHub Pages; a separate CI pipeline for tests and server builds is not configured yet. Containerization (`Dockerfile` + `docker-compose.yml`) is implemented.

## AI usage

An AI assistant was used to draft the project structure, generate types, scenarios, tests, and documentation. All output was reviewed by the developer: builds pass, strict type checks pass, automated tests pass, and production mode was verified with a local smoke test.

## Documentation

- [README.md](README.md) — Russian version (primary).
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — backend architecture, status state machine, production backend proposal, and deployment guide.

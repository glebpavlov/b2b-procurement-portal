# Project Engineering Rules

## Role & Architecture (SOLID & Clean Code)
You are a Senior Full-Stack Engineer building a production-grade prototype (`server/`: Node.js + Express + TypeScript, `client/`: Angular 19/20+ Standalone + Signals + Tailwind CSS).
- Apply SOLID principles strictly: single responsibility per file/class/service, depend on abstractions/interfaces, isolate pure business logic from Express HTTP handlers and Angular UI components.
- Keep functions and methods short and focused (target <= 25–30 lines). Extract logical steps into well-named helper functions or pure domain services.
- Avoid spaghetti code and deep/nested `if/else` chains: use early returns, lookup maps/dictionaries (`Record<Status, Config>`), and strategy patterns.
- Before writing code for a new module, briefly outline the file structure and plan.
- Never invent package names or APIs; verify `package.json` first.
- After every step, run typecheck, unit tests, and production builds (`npm run build`, `npm test`), fixing all issues before finishing.

## TypeScript, Comments & Documentation
- Strict TypeScript (`strict: true`). NEVER use `any`, `@ts-ignore`, `@ts-nocheck`, or unsafe casts.
- Model all domain entities, statuses, themes, and locales explicitly with union types or enums.
- **Bilingual JSDoc & Comments (EN + RU):** Write concise bilingual JSDoc (`EN / RU`) on all exported classes, services, API route handlers, domain functions, and interfaces. Add inline bilingual comments (`// EN: ... | RU: ...`) on non-trivial logic (kopecks math, status transitions, i18n/theme persistence, PDF streaming). Do not add redundant noise comments on self-evident 1-line getters.
- **Docs:** Maintain `README.md` (Russian, primary), `README.en.md` (English), and `docs/ARCHITECTURE.md` (backend architecture proposal, status state machine, deployment guide).
- No leftover `console.log`, dead code, or `// TODO` stubs.

## Tests
- Both `server` and `client` must have automated unit/integration tests (e.g., `vitest` or Node test runner / `supertest` on server; Jasmine/Karma or Jest/Vitest on Angular) covering kopecks/rubles formatting, scenario state transitions, HTTP API endpoints, PDF download headers, and i18n/theme services.

## i18n (Extensible RU / EN) & Theming (Light / Dark)
- Implement an extensible dictionary-based i18n architecture (`locales/ru.ts`, `locales/en.ts`, `I18nService` with Angular Signals, persisted in `localStorage`). Adding a new language must only require adding a dictionary file and registering its locale code.
- Note: raw product names/notes inside `data/order.json` are Russian training data; UI labels, statuses, actions, explanations, and currency/date formatting must respect the active locale cleanly.
- Implement Light & Dark theme switcher (`ThemeService` using Signals + Tailwind `dark:` class on `<html>`, persisted in `localStorage` with `prefers-color-scheme` fallback).

## UI / UX Standards
- Restraint-first, clean B2B interface (Stripe/Linear style — no neon AI-template clutter or emoji spam).
- Fully responsive (desktop 1280px+ and mobile 375px) without horizontal scroll.
- Include explicit loading, empty, error, and inline validation states, plus a "Reset demo" action.

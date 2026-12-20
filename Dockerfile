# syntax=docker/dockerfile:1

# EN: Build stage installs the full workspace and produces server and Angular artifacts. | RU: Стадия сборки устанавливает весь workspace и собирает сервер и Angular.
FROM node:22-alpine AS build

WORKDIR /app

# EN: Copy workspace manifests first so Docker can cache npm ci independently of source changes. | RU: Сначала копируем манифесты workspace, чтобы Docker кешировал npm ci независимо от изменений исходников.
COPY package.json package-lock.json ./
COPY server/package.json ./server/package.json
COPY client/package.json ./client/package.json

RUN npm ci

COPY . .

RUN npm run build

# EN: Runtime stage contains only production dependencies, built artifacts and training data. | RU: Runtime-стадия содержит только production-зависимости, собранные артефакты и учебные данные.
FROM node:22-alpine AS runtime

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

COPY package.json package-lock.json ./
COPY server/package.json ./server/package.json
COPY client/package.json ./client/package.json

# EN: Install only the server workspace production dependencies (express) at the root node_modules. | RU: Устанавливаем только production-зависимости workspace server (express) в корневой node_modules.
RUN npm ci --omit=dev --workspace=server && npm cache clean --force

COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/client/dist ./client/dist
COPY data ./data

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((response) => process.exit(response.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/dist/server.js"]

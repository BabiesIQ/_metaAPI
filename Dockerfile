FROM node:24-bookworm-slim AS build
WORKDIR /app

RUN npm install --global pnpm@12.16.1 --no-audit --no-fund
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY cloud/package.json cloud/package-lock.json ./cloud/
RUN npm ci --prefix cloud --include=dev --no-audit --no-fund

COPY . .
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080

COPY --from=build --chown=node:node /app/dist-platform ./dist-platform
COPY --from=build --chown=node:node /app/cloud/platform ./cloud/platform
COPY --from=build --chown=node:node /app/scripts/serve-platform.mjs ./scripts/serve-platform.mjs

USER node
EXPOSE 8080
CMD ["node", "scripts/serve-platform.mjs"]

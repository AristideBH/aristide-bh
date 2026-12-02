# Dockerfile for building and running the SvelteKit application (adapter-node).
#
# 1. `base`       : supported Node LTS + pnpm 10.
# 2. `sk-build`   : installs all dependencies from the lockfile and builds the application.
# 3. `prod-deps`  : installs production dependencies only.
# 4. final stage  : runs the built application.

FROM node:24-alpine AS base
WORKDIR /app
RUN npm install --global pnpm@10

FROM base AS sk-build

# Inlined at build time by `$env/static/public`
ARG PUBLIC_DIRECTUS_URL
ARG PUBLIC_COOKIE_DOMAIN
ARG PUBLIC_UMAMI_SRC
ARG PUBLIC_SITE_URL

COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

FROM base AS prod-deps
COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile --prod

FROM node:24-alpine
WORKDIR /app

ARG TZ=Europe/Paris
RUN apk --no-cache add curl tzdata
RUN cp /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

ENV NODE_ENV=production

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=sk-build /app/package.json ./package.json
COPY --from=sk-build /app/build ./build

EXPOSE 80
CMD ["node", "build/index.js"]

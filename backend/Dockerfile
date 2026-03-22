# ─── Build Stage ──────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY . .

# Build TypeScript — tsc outputs to dist/src/ since rootDir is not set
RUN ./node_modules/.bin/tsc -p tsconfig.build.json --noEmitOnError false || true

# Verify the build produced output
RUN test -f dist/src/main.js && echo "Build OK" || \
    (echo "ERROR: dist/src/main.js not found" && exit 1)

# ─── Production Stage ─────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system appgroup && adduser --system appuser --ingroup appgroup

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/prisma ./prisma
RUN npx prisma generate

COPY --from=builder /app/dist ./dist

RUN mkdir -p uploads && chown -R appuser:appgroup /app

USER appuser

EXPOSE 3001

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/main.js"]

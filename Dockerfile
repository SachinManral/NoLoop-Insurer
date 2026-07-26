# Build context = repo root (see docker-compose.yml) so the shared
# @noloop/ui sibling package is available at ../noloop-ui.
FROM node:20-alpine AS builder

WORKDIR /app
COPY noloop-ui ./noloop-ui
COPY noloop-insurer ./noloop-insurer

WORKDIR /app/noloop-insurer
RUN npm install
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3003

COPY --from=builder /app/noloop-ui /noloop-ui
COPY --from=builder /app/noloop-insurer/package*.json ./
COPY --from=builder /app/noloop-insurer/.next ./.next
COPY --from=builder /app/noloop-insurer/public ./public
COPY --from=builder /app/noloop-insurer/node_modules ./node_modules

EXPOSE 3003

CMD ["npm", "start", "--", "-p", "3003"]

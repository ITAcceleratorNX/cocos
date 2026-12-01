FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# OCR: Tesseract (rus+eng) + Poppler (pdftoppm for scanned PDFs)
RUN apk add --no-cache \
      tesseract-ocr \
      tesseract-ocr-data-rus \
      tesseract-ocr-data-eng \
      poppler-utils \
    && addgroup -S nodejs && adduser -S nextjs -G nodejs

COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/next.config.ts ./next.config.ts

# Private receipt files (mounted as volume in compose)
RUN mkdir -p /app/data/receipts && chown -R nextjs:nodejs /app/data
ENV RECEIPTS_DIR=/app/data/receipts

USER nextjs
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && node_modules/.bin/next start -H 0.0.0.0 -p 3000"]


# syntax=docker/dockerfile:1

FROM node:20-alpine AS development
WORKDIR /app

COPY backend/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY backend/ ./

EXPOSE 4040

CMD ["npm", "run", "dev"]

FROM node:20-alpine AS builder
WORKDIR /app

COPY backend/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY backend/tsconfig*.json ./
COPY backend/src ./src
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4040

COPY backend/package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi \
  && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY backend/drizzle ./drizzle

USER node

EXPOSE 4040

CMD ["node", "dist/server.js"]

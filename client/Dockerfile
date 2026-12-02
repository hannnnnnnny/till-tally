# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json ./client/
COPY server/package.json ./server/
COPY packages/analytics-contracts/package.json ./packages/analytics-contracts/
COPY scripts/generate-prisma-client.mjs ./scripts/
RUN npm ci
COPY tsconfig.base.json ./
COPY client ./client
# Public, non-secret values baked into the static bundle (shown on Help, Privacy and Terms).
ARG VITE_COMPANY_NAME=""
ARG VITE_SUPPORT_EMAIL=""
ARG VITE_LEGAL_REVIEWED="false"
ENV VITE_COMPANY_NAME=$VITE_COMPANY_NAME     VITE_SUPPORT_EMAIL=$VITE_SUPPORT_EMAIL     VITE_LEGAL_REVIEWED=$VITE_LEGAL_REVIEWED
RUN npm run build -w client

# ---- Runtime stage (static files served by nginx) ----
FROM nginx:alpine AS runtime
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80

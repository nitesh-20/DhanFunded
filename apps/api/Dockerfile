FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api
RUN npm ci
RUN npm run build --workspace=@dhanfunded/types \
  && npm run build --workspace=@dhanfunded/risk-engine \
  && npm run build --workspace=@dhanfunded/trading-integrations \
  && npm run build --workspace=@dhanfunded/api

ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]

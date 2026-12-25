FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages ./packages
COPY apps/worker ./apps/worker
RUN npm ci
RUN npm run build --workspace=@dhanfunded/risk-engine \
  && npm run build --workspace=@dhanfunded/trading-integrations \
  && npm run build --workspace=@dhanfunded/worker

ENV NODE_ENV=production
CMD ["node", "apps/worker/dist/index.js"]

FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/types ./packages/types
COPY apps/web ./apps/web
RUN npm ci
RUN npm run build --workspace=@dhanfunded/types && npm run build --workspace=@dhanfunded/web

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "run", "start", "--workspace=@dhanfunded/web", "--", "-p", "3000"]

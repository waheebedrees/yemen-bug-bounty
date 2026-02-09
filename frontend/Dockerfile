# frontend/Dockerfile
FROM node:20-alpine AS deps
RUN npm install -g pnpm
WORKDIR /usr/src/app
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install

FROM node:20-alpine AS runner
WORKDIR /usr/src/app
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY . .

RUN apk update && apk upgrade

EXPOSE 3000
CMD ["npx", "pnpm", "dev"]


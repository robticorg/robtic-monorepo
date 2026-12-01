FROM node:20 AS builder

ENV BUN_INSTALL="/root/.bun"
ENV PATH="/root/.bun/bin:${PATH}"

RUN apt-get update && apt-get install -y curl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN curl -fsSL https://bun.sh/install | bash

WORKDIR /workspace
COPY . .

RUN bun install --no-save || bun install
RUN bun run --filter @robo/dashboard build

FROM node:20-slim AS runtime
WORKDIR /app

COPY --from=builder /workspace/node_modules ./node_modules
COPY --from=builder /workspace/apps/dashboard/.next ./.next
COPY --from=builder /workspace/apps/dashboard/public ./public
COPY --from=builder /workspace/apps/dashboard/package.json ./package.json

ENV PORT=3001
EXPOSE 3001

CMD ["npx", "next", "start", "-p", "3001"]

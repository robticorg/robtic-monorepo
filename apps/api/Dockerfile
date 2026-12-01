FROM node:20 AS builder

ENV BUN_INSTALL="/root/.bun"
ENV PATH="/root/.bun/bin:${PATH}"

RUN apt-get update && apt-get install -y curl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN curl -fsSL https://bun.sh/install | bash

WORKDIR /workspace
COPY . .

RUN bun install --no-save || bun install
RUN bun run --filter @robo/api build

FROM node:20-slim AS runtime
WORKDIR /app

COPY --from=builder /workspace/node_modules ./node_modules
COPY --from=builder /workspace/apps/api/dist ./dist
COPY --from=builder /workspace/libs ./libs
COPY --from=builder /workspace/apps/api/.env .env

EXPOSE 3000
CMD ["node", "dist/main.js"]

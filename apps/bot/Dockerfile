FROM node:20 AS builder

ENV BUN_INSTALL="/root/.bun"
ENV PATH="/root/.bun/bin:${PATH}"

RUN apt-get update && apt-get install -y curl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN curl -fsSL https://bun.sh/install | bash

WORKDIR /workspace
COPY . .

# Install workspace dependencies and build only the bot package
RUN bun install --no-save || bun install
RUN bun run --filter @robo/bot build

# Runtime stage
FROM node:20-slim AS runtime
WORKDIR /app

# Copy runtime files from the builder
COPY --from=builder /workspace/node_modules ./node_modules
COPY --from=builder /workspace/apps/bot/dist ./dist
COPY --from=builder /workspace/libs ./libs

# Copy environment file if present (optional override in compose is recommended)
COPY --from=builder /workspace/apps/bot/.env .env

CMD ["node", "dist/bot.js"]

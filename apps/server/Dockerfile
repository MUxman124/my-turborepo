# Multi-stage build for production
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/server/package*.json ./apps/server/
COPY packages ./packages

# Install dependencies
RUN npm ci --only=production

# Build stage
FROM base AS builder
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/server/package*.json ./apps/server/
COPY packages ./packages

# Install all dependencies (including dev)
RUN npm ci

# Copy server source
COPY apps/server ./apps/server
COPY turbo.json ./

# Build the server
WORKDIR /app/apps/server
RUN npm run build

# Production stage
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 expressjs

# Copy built files and dependencies
COPY --from=deps --chown=expressjs:nodejs /app/node_modules ./node_modules
COPY --from=deps --chown=expressjs:nodejs /app/apps/server/node_modules ./apps/server/node_modules
COPY --from=builder --chown=expressjs:nodejs /app/apps/server/dist ./apps/server/dist
COPY --from=builder --chown=expressjs:nodejs /app/apps/server/package.json ./apps/server/

# Create uploads directory
RUN mkdir -p /app/apps/server/uploads && chown -R expressjs:nodejs /app/apps/server/uploads

USER expressjs

WORKDIR /app/apps/server

EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "dist/server.js"]

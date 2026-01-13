# Multi-stage build for production optimization

# Stage 1: Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build

# Stage 2: Production stage
FROM node:18-alpine AS production
WORKDIR /app

# create non-root user and group
RUN addgroup -g 1001 -S nodejs && \
  adduser -S nodejs -u 1001

# copy package files and set ownership so node user can install/run
COPY --chown=nodejs:nodejs package*.json ./

ENV NODE_ENV=production

# create logs dir and set ownership before installing/starting
RUN mkdir -p /app/logs && chown -R nodejs:nodejs /app

# install runtime deps (uses package-lock.json present in context)
RUN npm ci --omit=dev && npm cache clean --force

# copy built files with correct ownership
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

# switch to non-root user
USER nodejs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "const http=require('http'); const req=http.get('http://127.0.0.1:3000/health', r=>process.exit(r.statusCode===200?0:1)); req.on('error',()=>process.exit(1)); setTimeout(()=>process.exit(1),2500)"

CMD ["node", "dist/server.js"]

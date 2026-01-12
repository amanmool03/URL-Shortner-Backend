# Multi-stage build for production optimization

# Stage 1: Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci 

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Stage 2: Production stage
FROM node:18-alpine AS production

WORKDIR /app

# Create non-root user and group
RUN addgroup -g 1001 -S nodejs && \
  adduser -S nodejs -u 1001

# Copy package files
COPY package*.json ./

# Set production env and install only production deps
ENV NODE_ENV=production
RUN npm ci --omit=dev && npm cache clean --force

# Copy built files from builder stage
COPY --from=builder /app/dist ./dist

# Ensure app directory and files are owned by the non-root user
RUN chown -R nodejs:nodejs /app

# Create logs directory (ownership already fixed above)
RUN mkdir -p logs

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check (handles errors/timeouts)
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "const http=require('http'); const req=http.get('http://127.0.0.1:3000/health', r=>process.exit(r.statusCode===200?0:1)); req.on('error',()=>process.exit(1)); setTimeout(()=>process.exit(1),2500)"

# Start application
CMD ["node", "dist/server.js"]



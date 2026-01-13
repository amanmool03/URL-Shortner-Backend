# Quick Start Guide

## Prerequisites
- Docker and Docker Compose installed

## Steps to Run

### 1. Navigate to project directory
```bash
cd "system Arc"
```

### 2. Start the application
```bash
docker-compose up --build
```

This command will:
- Build the Node.js application image
- Start PostgreSQL database container
- Initialize the database schema
- Start the application server

### 3. Wait for services to be ready
You'll see output like:
```
production-postgres    | database system is ready to accept connections
production-nodejs-app  | Server running on port 3000 in production mode
production-nodejs-app  | Health check available at http://localhost:3000/health
```

### 4. Test the API

**Health Check:**
```bash
curl http://localhost:3000/health
```

**List Users:**
```bash
curl http://localhost:3000/api/v1/users
```

**Create User:**
```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "fullName": "Test User"}'
```

**Get User by ID:**
```bash
curl http://localhost:3000/api/v1/users/1
```

## Stop the Application

Press `Ctrl+C` or run:
```bash
docker-compose down
```

## Development Mode

For development with hot reload:
```bash
docker-compose -f docker-compose.dev.yml up --build
```

## Troubleshooting

**Port already in use:**
- Change port in `docker-compose.yml`: `"3001:3000"`

**Clean rebuild:**
```bash
docker-compose down -v
docker-compose up --build
```

**View logs:**
```bash
docker-compose logs -f app
docker-compose logs -f postgres
```


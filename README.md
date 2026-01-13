# Production Node.js Application

A production-ready Node.js application built with TypeScript, Express.js, PostgreSQL, and Docker. This application follows functional programming patterns with proper error handling, security, logging, and containerization.

## Features

- ✅ **TypeScript** - Type-safe codebase with strict type checking
- ✅ **Express.js** - Fast, unopinionated web framework
- ✅ **PostgreSQL** - Relational database with connection pooling
- ✅ **Functional Programming** - No classes, pure functions
- ✅ **Security** - Helmet, CORS, rate limiting, input validation
- ✅ **Logging** - Winston with daily rotating file logs
- ✅ **Error Handling** - Centralized error handling middleware
- ✅ **Docker** - Multi-stage Docker builds for production
- ✅ **Health Checks** - Kubernetes-ready health endpoints
- ✅ **Graceful Shutdown** - Proper cleanup on termination

## Project Structure

```
.
├── src/
│   ├── config/          # Configuration files (database, env)
│   ├── controllers/     # Request handlers (functional)
│   ├── middleware/      # Custom middleware (auth, error, validation)
│   ├── models/          # TypeScript interfaces/types
│   ├── routes/          # API routes
│   ├── services/        # Business logic (functional)
│   ├── utils/           # Utility functions (logger)
│   ├── app.ts           # Express app configuration
│   └── server.ts         # Server entry point
├── docker/
│   └── postgres/
│       └── init.sql     # Database initialization script
├── Dockerfile           # Production Docker image
├── Dockerfile.dev       # Development Docker image
├── docker-compose.yml   # Production Docker Compose
├── docker-compose.dev.yml # Development Docker Compose
└── package.json
```

## Prerequisites

- Docker and Docker Compose (recommended)
- OR Node.js >= 18.0.0 and PostgreSQL (for local development)

## Quick Start with Docker

### Step 1: Clone/Navigate to the project
```bash
cd "system Arc"
```

### Step 2: Build and start containers
```bash
docker-compose up --build
```

This will:
- Build the Node.js application
- Start PostgreSQL database
- Initialize the database schema
- Start the application on port 3000

### Step 3: Verify the application is running
```bash
# Check health endpoint
curl http://localhost:3000/health

# Or open in browser
open http://localhost:3000/health
```

### Step 4: Test the Users API

**List all users:**
```bash
curl http://localhost:3000/api/v1/users
```

**Create a new user:**
```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "fullName": "John Doe"
  }'
```

**Get user by ID:**
```bash
curl http://localhost:3000/api/v1/users/1
```

## Development Mode

For development with hot reload:

```bash
docker-compose -f docker-compose.dev.yml up --build
```

## Local Development (Without Docker)

### Step 1: Install dependencies
```bash
npm install
```

### Step 2: Set up PostgreSQL
Make sure PostgreSQL is running locally and create a database:
```sql
CREATE DATABASE app_db;
CREATE USER app_user WITH PASSWORD 'app_password';
GRANT ALL PRIVILEGES ON DATABASE app_db TO app_user;
```

### Step 3: Create .env file
Copy `env.example` to `.env` and update with your database credentials:
```bash
cp env.example .env
```

### Step 4: Run the application
```bash
# Development mode with hot reload
npm run dev

# Or build and run production mode
npm run build
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Application health status
- `GET /ready` - Readiness probe (checks database connection)
- `GET /live` - Liveness probe

### Users API
- `GET /api/v1/users` - List all users
- `POST /api/v1/users` - Create a new user
  ```json
  {
    "email": "user@example.com",
    "fullName": "John Doe"
  }
  ```
- `GET /api/v1/users/:id` - Get user by ID

## Environment Variables

The application uses the following environment variables (set in docker-compose.yml or .env):

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production) | `development` |
| `PORT` | Server port | `3000` |
| `PGHOST` | PostgreSQL host | `localhost` |
| `PGPORT` | PostgreSQL port | `5432` |
| `PGUSER` | PostgreSQL user | `app_user` |
| `PGPASSWORD` | PostgreSQL password | `app_password` |
| `PGDATABASE` | PostgreSQL database name | `app_db` |
| `PG_POOL_MAX` | Connection pool size | `10` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `200` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |
| `LOG_LEVEL` | Logging level | `info` |

## Docker Commands

```bash
# Start services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v

# Rebuild after code changes
docker-compose up --build
```

## Scripts

- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier

## Troubleshooting

### Port already in use
If port 3000 is already in use, change it in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Use port 3001 instead
```

### Database connection errors
Make sure PostgreSQL container is healthy:
```bash
docker-compose ps
docker-compose logs postgres
```

### Clean rebuild
If you encounter issues, try a clean rebuild:
```bash
docker-compose down -v
docker-compose up --build
```

## License

MIT License

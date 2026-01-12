# Production Node.js Application

A production-ready Node.js application built with TypeScript, Express.js, MongoDB, and Docker. This application follows senior-level best practices including proper error handling, security, logging, testing, and containerization.

## Features

- ✅ **TypeScript** - Type-safe codebase with strict type checking
- ✅ **Express.js** - Fast, unopinionated web framework
- ✅ **MongoDB** - NoSQL database with Mongoose ODM
- ✅ **JWT Authentication** - Secure token-based authentication
- ✅ **Security** - Helmet, CORS, rate limiting, input validation
- ✅ **Logging** - Winston with daily rotating file logs
- ✅ **Error Handling** - Centralized error handling middleware
- ✅ **Docker** - Multi-stage Docker builds for production
- ✅ **Health Checks** - Kubernetes-ready health endpoints
- ✅ **Graceful Shutdown** - Proper cleanup on termination
- ✅ **Testing** - Jest configuration for unit/integration tests
- ✅ **Code Quality** - ESLint and Prettier configuration

## Project Structure

```
.
├── src/
│   ├── config/          # Configuration files (database, env)
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Custom middleware (auth, error, validation)
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions (logger)
│   ├── app.ts           # Express app configuration
│   └── server.ts        # Server entry point
├── dist/                # Compiled JavaScript (generated)
├── logs/                # Application logs (generated)
├── Dockerfile           # Production Docker image
├── Dockerfile.dev       # Development Docker image
├── docker-compose.yml   # Production Docker Compose
├── docker-compose.dev.yml # Development Docker Compose
├── package.json
├── tsconfig.json
└── README.md
```

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Docker and Docker Compose (for containerized deployment)
- MongoDB (if running locally without Docker)

## Installation

### Local Development

1. Clone the repository:
```bash
git clone <repository-url>
cd production-nodejs-app
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/production-app
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
```

5. Start MongoDB (if not using Docker):
```bash
# Using MongoDB locally
mongod
```

6. Build and run:
```bash
npm run build
npm start
```

Or run in development mode with hot reload:
```bash
npm run dev
```

### Docker Development

1. Start the development environment:
```bash
docker-compose -f docker-compose.dev.yml up --build
```

2. The application will be available at `http://localhost:3000`

### Docker Production

1. Build and start production containers:
```bash
docker-compose up --build -d
```

2. View logs:
```bash
docker-compose logs -f app
```

3. Stop containers:
```bash
docker-compose down
```

## API Endpoints

### Health Check
- `GET /health` - Application health status
- `GET /ready` - Readiness probe (checks database connection)
- `GET /live` - Liveness probe

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `GET /api/v1/auth/profile` - Get current user profile (requires authentication)

### Example Requests

#### Register User
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

#### Get Profile (Authenticated)
```bash
curl -X GET http://localhost:3000/api/v1/auth/profile \
  -H "Authorization: Bearer <access_token>"
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production) | `development` |
| `PORT` | Server port | `3000` |
| `API_VERSION` | API version prefix | `v1` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/production-app` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | Required |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiration | `30d` |
| `BCRYPT_ROUNDS` | Password hashing rounds | `12` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (ms) | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |
| `LOG_LEVEL` | Logging level | `info` |
| `LOG_DIR` | Log directory | `./logs` |

## Scripts

- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Generate test coverage report
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run type-check` - Type check without emitting files

## Security Features

- **Helmet.js** - Sets various HTTP headers for security
- **CORS** - Configurable Cross-Origin Resource Sharing
- **Rate Limiting** - Prevents brute force attacks
- **Input Validation** - Express-validator for request validation
- **Password Hashing** - Bcrypt with configurable rounds
- **JWT Authentication** - Secure token-based auth
- **Request ID** - Track requests through the system
- **Error Handling** - No sensitive data leakage in errors

## Logging

The application uses Winston for logging with:
- Console output (development)
- Daily rotating log files (production)
- Separate error logs
- Exception and rejection handlers
- Structured JSON logging in production

Logs are stored in the `logs/` directory:
- `combined-YYYY-MM-DD.log` - All logs
- `error-YYYY-MM-DD.log` - Error logs only
- `exceptions-YYYY-MM-DD.log` - Uncaught exceptions
- `rejections-YYYY-MM-DD.log` - Unhandled promise rejections

## Testing

Run tests with:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

## Production Deployment

### Docker Production Build

1. Build the production image:
```bash
docker build -t production-nodejs-app:latest .
```

2. Run the container:
```bash
docker run -d \
  -p 3000:3000 \
  -e MONGODB_URI=mongodb://mongo:27017/production-app \
  -e JWT_SECRET=your-production-secret \
  -e JWT_REFRESH_SECRET=your-production-refresh-secret \
  --name production-app \
  production-nodejs-app:latest
```

### Docker Compose Production

```bash
docker-compose up -d
```

### Kubernetes

The application includes health check endpoints suitable for Kubernetes:
- `/health` - General health check
- `/ready` - Readiness probe (checks database)
- `/live` - Liveness probe

Example Kubernetes deployment:
```yaml
livenessProbe:
  httpGet:
    path: /live
    port: 3000
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 5
```

## Best Practices Implemented

1. **Separation of Concerns** - Controllers, services, and models are separated
2. **Error Handling** - Centralized error handling with custom error classes
3. **Type Safety** - Full TypeScript implementation
4. **Security** - Multiple layers of security middleware
5. **Logging** - Comprehensive logging strategy
6. **Validation** - Input validation on all endpoints
7. **Database** - Connection pooling and graceful disconnection
8. **Graceful Shutdown** - Proper cleanup on process termination
9. **Docker** - Multi-stage builds for optimized images
10. **Health Checks** - Kubernetes-ready health endpoints

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License

## Support

For issues and questions, please open an issue on the repository.



# Project Structure

## Overview

```
xplor/
├── src/                      # Source code
│   ├── config/              # Configuration files
│   │   ├── db.ts           # Prisma client & DB connection
│   │   └── env.ts          # Environment variables
│   ├── services/           # Business logic layer
│   │   ├── websiteActions.service.ts
│   │   └── actionData.service.ts
│   ├── examples/           # Usage examples
│   │   └── usage.ts
│   ├── __tests__/          # Test suites
│   │   ├── websiteActions.test.ts
│   │   └── actionData.test.ts
│   └── index.ts            # Public API exports
│
├── prisma/                  # Prisma ORM
│   └── schema.prisma       # Database schema
│
├── dist/                    # Compiled JavaScript (generated)
├── scripts/                 # Utility scripts
│   └── setup.sh            # Initial setup script
│
├── .env                     # Environment variables (gitignored)
├── .env.example            # Environment template
├── .gitignore              # Git ignore rules
├── .dockerignore           # Docker ignore rules
├── .prettierrc             # Prettier config
├── docker-compose.yml      # Docker compose config
├── Dockerfile              # Docker build config
├── package.json            # NPM dependencies & scripts
├── tsconfig.json           # TypeScript config
├── vitest.config.ts        # Vitest test config
└── README.md               # Project documentation
```

## Layer Architecture

### 1. Config Layer (`src/config/`)
- **Purpose**: Application configuration and initialization
- **Files**:
  - `db.ts`: Prisma client singleton, connection management
  - `env.ts`: Environment variable validation and exports

### 2. Services Layer (`src/services/`)
- **Purpose**: Business logic and external API integration
- **Files**:
  - `websiteActions.service.ts`: Fetch website actions from generator API
  - `actionData.service.ts`: Find and save action data, query database

### 3. Test Layer (`src/__tests__/`)
- **Purpose**: Unit and integration tests
- **Files**:
  - `websiteActions.test.ts`: Tests for websiteActions service
  - `actionData.test.ts`: Tests for actionData service

### 4. Examples Layer (`src/examples/`)
- **Purpose**: Usage examples and documentation
- **Files**:
  - `usage.ts`: Complete usage examples

## Database Schema

### Action Model
```prisma
model Action {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  websiteURL  String   # Target website URL
  actionName  String   # Name of the action (e.g., "like", "follow")
  actionURL   String   # URL to perform the action
  code        String   # Selector/code to execute action
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

**Indexes**: Composite index on `(websiteURL, actionName)` for fast lookups

## Key Design Decisions

### 1. Prisma over Mongoose
- Type-safe queries
- Better TypeScript integration
- Automatic migrations
- Built-in connection pooling

### 2. Service Pattern
- Separation of concerns
- Easy to test
- Scalable architecture

### 3. Environment-based Configuration
- Secure credential management
- Easy deployment to different environments
- Clear configuration documentation

### 4. Docker Support
- Consistent development environment
- Easy production deployment
- Isolated MongoDB instance

## Testing Strategy

- **Mocking**: External APIs (fetch) and database (Prisma)
- **Coverage**: All public service functions
- **Types**: Full type safety in tests
- **Speed**: Fast unit tests with no external dependencies

## Deployment Options

### Option 1: Docker Compose
```bash
docker-compose up -d
```

### Option 2: Cloud Platform
- Vercel, Railway, Render, etc.
- Connect to MongoDB Atlas
- Set environment variables

### Option 3: Traditional Server
```bash
npm run build
NODE_ENV=production node dist/index.js
```

## Scalability Considerations

1. **Database**: Indexed queries, connection pooling
2. **Services**: Stateless design for horizontal scaling
3. **Caching**: Easy to add Redis/memory cache layer
4. **Rate Limiting**: Can add per-user or per-service limits
5. **Monitoring**: Structured for adding logging/metrics

## Future Enhancements

- [ ] Add logging framework (Winston/Pino)
- [ ] Add rate limiting
- [ ] Add caching layer (Redis)
- [ ] Add API layer (Express/Fastify)
- [ ] Add authentication/authorization
- [ ] Add background job processing
- [ ] Add monitoring/observability (OpenTelemetry)

# Xplor

Scalable TypeScript project for website action automation with Prisma ORM, MongoDB, and REST API.

## Features

- ✅ **TypeScript** with strict mode
- ✅ **Prisma ORM** with MongoDB
- ✅ **REST API** with Express
- ✅ **Swagger/OpenAPI** documentation
- ✅ **Vitest** for comprehensive testing
- ✅ **Docker** support for easy deployment
- ✅ **Clean architecture** with separation of concerns
- ✅ **Type-safe** database operations
- ✅ **Environment configuration** management
- ✅ **Complete CRUD** operations for actions

## Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your values

# Generate Prisma client
npm run prisma:generate

# Run tests
npm test

# Start development server
npm run dev
```

The API will be available at:
- **API**: http://localhost:3000
- **Swagger UI**: http://localhost:3000/api-docs
- **Postman**: Import `postman_collection.json`
- **Health Check**: http://localhost:3000/health

### Docker

```bash
# Start MongoDB + App
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with watch mode |
| `npm run build` | Build TypeScript to JavaScript |
| `npm start` | Run production build |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run type-check` | Check TypeScript types |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:studio` | Open Prisma Studio UI |

## Environment Variables

Create a `.env` file:

```env
MONGODB_URL=mongodb://localhost:27017/xplor
GENERATOR_URL=http://195.154.212.182:7001
GENERATOR_USERNAME=admin
GENERATOR_PASSWORD=L9mGnx17KG7jKjyKxATMKnRc8uwN9v
DARKWATER_URL=http://localhost:8002
NODE_ENV=development
PORT=3000
```

**API Endpoints:**
- `GENERATOR_URL`: AI service for action discovery (requires authentication)
- `DARKWATER_URL`: Playwright automation service for action execution

## Architecture

```
src/
├── api/                # REST API layer
│   ├── controllers/    # Request handlers
│   │   └── action.controller.ts
│   └── routes/         # Express routes
│       └── action.routes.ts
├── config/             # Configuration & Database
│   ├── db.ts          # Prisma client & connection
│   ├── env.ts         # Environment variables
│   └── swagger.ts     # Swagger/OpenAPI config
├── services/          # Business logic
│   └── action/        # Action service
│       ├── action.service.ts              # CRUD operations
│       ├── findActionsFromWebsite.service.ts
│       ├── findDataFromAction.service.ts
│       └── index.ts
├── examples/          # Usage examples
│   └── usage.ts
├── __tests__/         # Test suites
│   ├── action.service.test.ts
│   ├── actionData.test.ts
│   └── websiteActions.test.ts
├── app.ts             # Express app configuration
├── server.ts          # Server entry point
└── index.ts           # Public SDK exports
```

## Database Schema

### Action Model

```prisma
model Action {
  id                    String   @id @default(auto())
  websiteURL            String
  actionName            String
  actionURL             String
  actionURLTypeVariable Boolean  @default(false)  # Is URL generic or specific?
  code                  Json     # Supports string, object, or array
  actionLogs            Json[]   @default([])     # Enrichment history
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  executions            ActionExecution[]
}
```

**Fields:**
- `code`: Accepts flexible JSON (string, object, or array)
- `actionURLTypeVariable`: Whether the URL is generic (reusable) or contains specific IDs
- `actionLogs`: History of enrichment steps (find-url, generate-code)

### ActionExecution Model (Execution Logs)

```prisma
model ActionExecution {
  id          String   @id @default(auto())
  actionId    String   # Reference to Action
  userId      String   # GoLogin profile ID
  success     Boolean  # Execution status
  data        Json?    # Execution result
  error       String?  # Error message if failed
  executedAt  DateTime @default(now())
  action      Action   @relation(...)
}
```

**Automatic Logging:** Every execution is logged automatically when you call `POST /api/actions/execute`

**8 Query Endpoints:** View logs by action, user, success/failure, or get statistics

See [EXECUTION_LOGS.md](./EXECUTION_LOGS.md) for complete logging documentation.

## API Usage

### REST API

The project includes a complete REST API with Swagger documentation.

See [REST_API.md](./REST_API.md) for detailed endpoint documentation.

**Quick Example:**

```bash
# Start the server
npm run dev

# Generate actions from a website (AI)
curl -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{"websiteURL": "https://instagram.com"}'

# Step 1: Find action URL
curl -X POST http://localhost:3000/api/actions/find-url \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["user1"],
    "websiteURL": "https://twitter.com"
  }'
# Returns actionId

# Step 2: Generate Playwright code
curl -X POST http://localhost:3000/api/actions/generate-code \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["user1"]
  }'

# Step 3: Execute action
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["user1", "user2"]
  }'

# Create an action manually
curl -X POST http://localhost:3000/api/actions \
  -H "Content-Type: application/json" \
  -d '{
    "websiteURL": "https://twitter.com",
    "actionName": "like",
    "actionURL": "https://twitter.com/like",
    "code": "button[data-testid=\"like\"]"
  }'

# Get all actions
curl http://localhost:3000/api/actions

# View Swagger docs
open http://localhost:3000/api-docs
```

### SDK / Programmatic Usage

You can also use the SDK directly in your TypeScript/JavaScript code:

#### CRUD Operations

```typescript
import { 
  connectDB,
  createAction,
  getActionById,
  getAllActions,
  getActionsByWebsite,
  getActionByWebsiteAndName,
  updateAction,
  deleteAction,
  countActionsByWebsite,
  searchActions
} from 'xplor';

// Connect to database
await connectDB();

// Create
const action = await createAction({
  websiteURL: 'https://twitter.com',
  actionName: 'like',
  actionURL: 'https://twitter.com/like',
  code: 'button[data-testid="like"]'
});

// Read
const actionById = await getActionById(action.id);
const allActions = await getAllActions();
const twitterActions = await getActionsByWebsite('https://twitter.com');
const likeAction = await getActionByWebsiteAndName('https://twitter.com', 'like');

// Update
const updated = await updateAction(action.id, {
  code: 'button[aria-label="Like"]'
});

// Delete
await deleteAction(action.id);

// Utilities
const count = await countActionsByWebsite('https://twitter.com');
const results = await searchActions('like');
```

### External Services

```typescript
import { getWebsiteActions, findActionData } from 'xplor';

// Get actions from external API
const actions = await getWebsiteActions('https://twitter.com');

// Find action data for users
const results = await findActionData('like', ['user1', 'user2'], 'https://twitter.com');
```

## API Testing

### Automated Tests (Vitest)
Tests are written with Vitest and include:
- ✅ CRUD operation tests
- ✅ External service tests
- ✅ Mocked external dependencies
- ✅ Type-safe mocks

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test action.service.test.ts
```

### Manual API Testing

#### Postman
Import the collection for interactive testing:
```bash
# Import these files in Postman:
- postman_collection.json    # All 13 endpoints
- postman_environment.json   # Environment variables
```

See [POSTMAN.md](./POSTMAN.md) for detailed setup guide.

#### Swagger UI
Interactive API documentation:
```
http://localhost:3000/api-docs
```

#### Test Script
Automated API testing:
```bash
./test-api.sh
```

## Production Deployment

1. Build the Docker image:
```bash
docker build -t xplor .
```

2. Run with docker-compose:
```bash
docker-compose up -d
```

3. Or deploy to your platform (Vercel, Railway, Render, etc.)

## Contributing

1. Ensure all tests pass: `npm test`
2. Check types: `npm run type-check`
3. Build successfully: `npm run build`

## License

MIT

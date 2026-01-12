# Xplor

Scalable TypeScript project for website action automation with Prisma ORM and MongoDB.

## Features

- ✅ **TypeScript** with strict mode
- ✅ **Prisma ORM** with MongoDB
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

# Start development
npm run dev
```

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
BASE_URL=http://localhost:8002
NODE_ENV=development
```

## Architecture

```
src/
├── config/              # Configuration & Database
│   ├── db.ts           # Prisma client & connection
│   └── env.ts          # Environment variables
├── services/           # Business logic
│   └── action/         # Action service
│       ├── action.service.ts              # CRUD operations
│       ├── findActionsFromWebsite.service.ts
│       ├── findDataFromAction.service.ts
│       └── index.ts
├── examples/           # Usage examples
│   └── usage.ts
├── __tests__/          # Test suites
│   ├── action.service.test.ts
│   ├── actionData.test.ts
│   └── websiteActions.test.ts
└── index.ts            # Public API exports
```

## Database Schema

### Action Model

```prisma
model Action {
  id          String   @id @default(auto())
  websiteURL  String
  actionName  String
  actionURL   String
  code        String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## API Usage

### CRUD Operations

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

## Testing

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

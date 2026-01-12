# Complete API Reference

## 🎯 Complete 3-Phase Workflow

### Phase 1: Discover Actions (AI)
**POST** `/api/actions/generate`

```bash
curl -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{"websiteURL": "https://instagram.com"}'
```

**Response:** `["like", "comment", "follow", "share", "save"]`

---

### Phase 2: Find Action Data (Browser Automation)
**POST** `/api/actions/find-data`

```bash
curl -X POST http://localhost:3000/api/actions/find-data \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["gologin-1"],
    "websiteURL": "https://instagram.com"
  }'
```

**Response:**
```json
[{
  "userId": "gologin-1",
  "success": true,
  "data": {
    "actionURL": "https://instagram.com/...",
    "code": "button[aria-label='Like']"
  }
}]
```

**Saved to DB with ID:** `507f1f77bcf86cd799439011`

---

### Phase 3: Execute Action (Playwright)
**POST** `/api/actions/execute`

```bash
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["gologin-1", "gologin-2"]
  }'
```

**Response:**
```json
[
  {
    "userId": "gologin-1",
    "success": true,
    "data": {"executed": true}
  },
  {
    "userId": "gologin-2",
    "success": true,
    "data": {"executed": true}
  }
]
```

---

## 📊 All Endpoints (12 Total)

### External Services (2 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/actions/generate` | Discover available actions using AI |
| POST | `/api/actions/find-data` | Find action metadata (paths, selectors) |

### Action Execution (1 endpoint)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/actions/execute` | Execute action with Playwright automation |

### CRUD Operations (7 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/actions` | Create action manually |
| GET | `/api/actions` | Get all actions |
| GET | `/api/actions/:id` | Get action by ID |
| GET | `/api/actions/website/:url` | Get actions by website |
| PUT | `/api/actions/:id` | Update action |
| DELETE | `/api/actions/:id` | Delete action |
| GET | `/api/actions/search/:term` | Search actions |

### System (2 endpoints)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api-docs` | Swagger UI documentation |

---

## 🔧 Environment Variables

```env
MONGODB_URL=mongodb://localhost:27017/xplor
GENERATOR_URL=http://195.154.212.182:7001    # AI service
DARKWATER_URL=http://localhost:8002          # Playwright automation
NODE_ENV=development
PORT=3000
```

---

## 📂 Service Architecture

```
src/services/action/
├── findActionsFromWebsite.service.ts  - AI discovery (GENERATOR_URL)
├── findActionData.service.ts          - Data enrichment (DARKWATER_URL /action)
├── executeAction.service.ts           - Execution (DARKWATER_URL /execute-playwright)
└── action.service.ts                  - CRUD operations (MongoDB)
```

---

## 🧪 Testing

```bash
# Run all tests (20 tests total)
npm test

# Run specific test
npm test executeAction.test.ts

# Type check
npm run type-check

# Build
npm run build
```

**Test Coverage:**
- `findActionsFromWebsite.test.ts` - 3 tests
- `findActionData.test.ts` - 3 tests  
- `executeAction.test.ts` - 4 tests ✨ NEW
- `action.service.test.ts` - 10 tests

---

## 🚀 Quick Start

```bash
# 1. Install
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env with your API URLs

# 3. Generate Prisma client
npm run prisma:generate

# 4. Start server
npm run dev
```

Server runs on: http://localhost:3000
Swagger docs: http://localhost:3000/api-docs

---

## 📝 Example: Complete Workflow

```bash
# 1. Discover actions
ACTIONS=$(curl -s -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{"websiteURL": "https://twitter.com"}')
echo $ACTIONS
# Output: ["like", "retweet", "reply", ...]

# 2. Find data for "like" action
DATA=$(curl -s -X POST http://localhost:3000/api/actions/find-data \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["gologin-profile-1"],
    "websiteURL": "https://twitter.com"
  }')
echo $DATA
# Saved to DB

# 3. Get the action ID from database
ACTION_ID=$(curl -s http://localhost:3000/api/actions/website/https%3A%2F%2Ftwitter.com \
  | jq -r '.[0].id')

# 4. Execute the action
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d "{
    \"actionId\": \"$ACTION_ID\",
    \"userIds\": [\"gologin-profile-1\", \"gologin-profile-2\"]
  }"
# Action executed for both users!
```

---

## 🎯 Key Features

✅ **AI-Powered Discovery** - Automatically find available actions
✅ **Browser Automation** - Discover action selectors automatically  
✅ **Playwright Execution** - Execute actions with real browsers
✅ **Multi-User Support** - Execute for multiple GoLogin profiles
✅ **Captcha Handling** - Automatic captcha trigger detection
✅ **Complete CRUD** - Manually manage actions
✅ **Type-Safe** - Full TypeScript with strict mode
✅ **Well-Tested** - 20 unit tests
✅ **Documented** - Swagger UI + comprehensive docs

---

## 📚 Documentation Files

- `README.md` - Main documentation
- `API.md` - SDK/programmatic usage
- `REST_API.md` - Complete REST API reference
- `ENDPOINTS.md` - Quick endpoint reference
- `WORKFLOW.md` - 3-phase workflow explained
- `ROUTES_MAPPING.md` - Route to service mapping
- `COMPLETE_API.md` - This file
- Swagger UI at `/api-docs` - Interactive API explorer

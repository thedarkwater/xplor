# Action Discovery & Execution Workflow

This document explains the complete workflow from discovering actions to executing them.

---

## 🎯 Three-Phase Process

### Phase 1: Discover Available Actions (AI)

**Endpoint:** `POST /api/actions/generate`

**Purpose:** Use AI to discover what actions are available on a website

**Example:**
```bash
curl -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{"websiteURL": "https://instagram.com"}'
```

**Response:**
```json
{
  "actions": ["like", "comment", "follow", "share", "save", "repost"]
}
```

**What it does:**
- Calls external AI API (Grok-4)
- Analyzes the website to find available actions
- Returns a list of action names

---

### Phase 2: Enrich Action Data (Browser Automation)

**Endpoint:** `POST /api/actions/find-data`

**Purpose:** Discover the technical details needed to execute an action (paths, selectors)

**Example:**
```bash
curl -X POST http://localhost:3000/api/actions/find-data \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["gologin-profile-1", "gologin-profile-2"],
    "websiteURL": "https://instagram.com"
  }'
```

**Response:**
```json
[
  {
    "userId": "gologin-profile-1",
    "success": true,
    "data": {
      "actionURL": "https://instagram.com/p/ABC123/liked_by/",
      "code": "button[aria-label='Like']"
    }
  },
  {
    "userId": "gologin-profile-2",
    "success": true,
    "data": {
      "actionURL": "https://instagram.com/p/ABC123/liked_by/",
      "code": "button[aria-label='Like']"
    }
  }
]
```

**What it does:**
1. Opens browser with GoLogin profile
2. Navigates to the website
3. Finds the path/URL for the action
4. Discovers CSS selector or code to trigger it
5. **Saves to database** (MongoDB)
6. Returns enriched data

**Important:** This does NOT execute the action - it only discovers how to execute it.

---

### Phase 3: Execute Action (Future Implementation)

**Endpoint:** `POST /api/actions/execute` (to be implemented)

**Purpose:** Actually perform the action using the discovered data

**Example (future):**
```bash
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["gologin-profile-1"],
    "targetURL": "https://instagram.com/p/ABC123/"
  }'
```

**What it will do:**
1. Fetch action data from database (actionURL, code)
2. Open browser with GoLogin profile
3. Navigate to target URL
4. Execute the action using discovered selector/code
5. Return execution result

---

## 📊 Complete Workflow Example

```bash
# Step 1: Discover available actions
curl -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{"websiteURL": "https://twitter.com"}'
# Response: ["like", "retweet", "reply", "bookmark", "share"]

# Step 2: Enrich "like" action data
curl -X POST http://localhost:3000/api/actions/find-data \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["gologin-1"],
    "websiteURL": "https://twitter.com"
  }'
# Response: {userId: "gologin-1", data: {actionURL: "...", code: "button[data-testid='like']"}}
# Saved to DB with ID: 507f1f77bcf86cd799439011

# Step 3: Execute the action (future)
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["gologin-1"],
    "targetURL": "https://twitter.com/elonmusk/status/123456"
  }'
# Will actually like the tweet
```

---

## 🔄 Alternative: Manual CRUD

You can also manually create actions without discovery:

```bash
# Create action manually
curl -X POST http://localhost:3000/api/actions \
  -H "Content-Type: application/json" \
  -d '{
    "websiteURL": "https://twitter.com",
    "actionName": "like",
    "actionURL": "https://twitter.com/like",
    "code": "button[data-testid=\"like\"]"
  }'

# Get action by website
curl http://localhost:3000/api/actions/website/https%3A%2F%2Ftwitter.com

# Execute using this manually created action (future)
```

---

## 🎭 Separation of Concerns

| Phase | Route | Purpose | External Calls |
|-------|-------|---------|----------------|
| **Discovery** | `/generate` | Find available actions | AI API (Grok-4) |
| **Enrichment** | `/find-data` | Find paths & selectors | Browser automation API |
| **Execution** | `/execute` (future) | Perform the action | Browser automation |
| **CRUD** | `/actions/*` | Manual management | Database only |

---

## 🔐 Database Schema

After `/find-data`, actions are saved with:

```typescript
{
  id: "507f1f77bcf86cd799439011",
  websiteURL: "https://twitter.com",
  actionName: "like",
  actionURL: "https://twitter.com/like",  // Discovered by /find-data
  code: "button[data-testid='like']",     // Discovered by /find-data
  createdAt: "2026-01-12T23:00:00.000Z",
  updatedAt: "2026-01-12T23:00:00.000Z"
}
```

This data is then used by the future `/execute` endpoint.

---

## ✅ Current Status

- ✅ Phase 1: `/generate` - Implemented & working
- ✅ Phase 2: `/find-data` - Implemented & working
- ⏳ Phase 3: `/execute` - To be implemented
- ✅ CRUD operations - Fully implemented

---

## 🚀 Next Steps

To implement execution:

1. Create new endpoint `POST /api/actions/execute`
2. Create `executeAction.service.ts`
3. Fetch action data from database
4. Use browser automation to perform action
5. Return execution results

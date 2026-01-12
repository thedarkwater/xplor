# Routes to Services Mapping

This document maps each API route to its corresponding service function.

---

## 🌐 External Services

### POST /api/actions/generate
**Controller:** `generateActionsFromWebsiteHandler`  
**Service:** `getWebsiteActions` from `findActionsFromWebsite.service.ts`  
**Description:** Generates available actions from a website using external AI API

**Request:**
```json
{
  "websiteURL": "https://instagram.com"
}
```

**Service Call:**
```typescript
const actions = await getWebsiteActions(websiteURL);
```

---

### POST /api/actions/find-data
**Controller:** `findActionDataHandler`  
**Service:** `findActionData` from `findActionData.service.ts`  
**Description:** Discovers and enriches action data (finds paths, selectors) - does NOT execute the action

**Request:**
```json
{
  "actionName": "like",
  "userIds": ["user1", "user2"],
  "websiteURL": "https://twitter.com"
}
```

**Service Call:**
```typescript
const results = await findActionData(actionName, userIds, websiteURL);
```

**What it does:**
1. For each user, calls external API at `DARKWATER_URL/action`
2. Uses browser automation with GoLogin profile to analyze the website
3. Discovers the actionURL (path to the action)
4. Finds the CSS selector or code needed to execute the action
5. Saves discovered data (actionURL, code) to MongoDB
6. Returns the enriched action data for all users

**Important:** This enriches the action data but does NOT execute the action itself. The actual execution will be in a separate function.

---

## 📝 CRUD Operations

### POST /api/actions
**Controller:** `createActionHandler`  
**Service:** `createAction` from `action.service.ts`  
**Description:** Creates a new action in database

---

### GET /api/actions
**Controller:** `getAllActionsHandler`  
**Service:** `getAllActions` from `action.service.ts`  
**Description:** Gets all actions from database

---

### GET /api/actions/:id
**Controller:** `getActionByIdHandler`  
**Service:** `getActionById` from `action.service.ts`  
**Description:** Gets a specific action by ID

---

### GET /api/actions/website/:websiteURL
**Controller:** `getActionsByWebsiteHandler`  
**Service:** `getActionsByWebsite` from `action.service.ts`  
**Description:** Gets all actions for a specific website

---

### PUT /api/actions/:id
**Controller:** `updateActionHandler`  
**Service:** `updateAction` from `action.service.ts`  
**Description:** Updates an existing action

---

### DELETE /api/actions/:id
**Controller:** `deleteActionHandler`  
**Service:** `deleteAction` from `action.service.ts`  
**Description:** Deletes an action

---

### GET /api/actions/search/:term
**Controller:** `searchActionsHandler`  
**Service:** `searchActions` from `action.service.ts`  
**Description:** Searches actions by term

---

## 📁 File Structure

```
src/
├── api/
│   ├── controllers/
│   │   └── action.controller.ts
│   │       ├── generateActionsFromWebsiteHandler()
│   │       ├── findActionDataHandler()           ← Calls findActionData (enrichment only)
│   │       ├── createActionHandler()
│   │       ├── getAllActionsHandler()
│   │       ├── getActionByIdHandler()
│   │       ├── getActionsByWebsiteHandler()
│   │       ├── updateActionHandler()
│   │       ├── deleteActionHandler()
│   │       └── searchActionsHandler()
│   └── routes/
│       └── action.routes.ts
│           ├── POST /api/actions/generate
│           ├── POST /api/actions/find-data     ← Route for findActionData (enrichment)
│           ├── POST /api/actions
│           ├── GET /api/actions
│           ├── GET /api/actions/:id
│           ├── GET /api/actions/website/:url
│           ├── PUT /api/actions/:id
│           ├── DELETE /api/actions/:id
│           └── GET /api/actions/search/:term
└── services/action/
    ├── findActionsFromWebsite.service.ts
    │   └── getWebsiteActions()
    ├── findActionData.service.ts             ← Renamed from findDataFromAction
    │   └── findActionData()                   ← Main function
    ├── action.service.ts
    │   ├── createAction()
    │   ├── getActionById()
    │   ├── getAllActions()
    │   ├── getActionsByWebsite()
    │   ├── getActionByWebsiteAndName()
    │   ├── updateAction()
    │   ├── deleteAction()
    │   ├── deleteActionsByWebsite()
    │   ├── countActionsByWebsite()
    │   └── searchActions()
    └── index.ts
```

---

## 🧪 Testing the Find Data Route

```bash
# Start server
npm run dev

# Find action data (calls findActionData - enrichment only, no execution)
curl -X POST http://localhost:3000/api/actions/find-data \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["user-id-1", "user-id-2"],
    "websiteURL": "https://twitter.com"
  }'
```

**Expected Response:**
```json
[
  {
    "userId": "user-id-1",
    "success": true,
    "data": {
      "actionURL": "https://twitter.com/like",
      "code": "button[data-testid='like']"
    }
  },
  {
    "userId": "user-id-2",
    "success": true,
    "data": {
      "actionURL": "https://twitter.com/like",
      "code": "button[data-testid='like']"
    }
  }
]
```

---

## ✅ Summary

- ✅ **Route exists:** `POST /api/actions/find-data`
- ✅ **Service exists:** `findActionData` in `findActionData.service.ts`
- ✅ **Purpose:** Enriches action data (finds paths, selectors) - does NOT execute
- ✅ **Documented in Swagger:** Under "External Services" tag
- ✅ **Controller renamed:** `executeActionForUsersHandler` → `findActionDataHandler`
- ✅ **Route renamed:** `/execute` → `/find-data` (clearer intent)
- ✅ **File renamed:** `findDataFromAction` → `findActionData` (clearer name)

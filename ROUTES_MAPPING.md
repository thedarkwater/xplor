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

### POST /api/actions/execute
**Controller:** `executeActionForUsersHandler`  
**Service:** `findActionData` from `findActionData.service.ts`  
**Description:** Executes an action for multiple users and saves to database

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
1. For each user, calls external API at `BASE_URL/action`
2. Executes browser automation with GoLogin profile
3. Saves action data (actionURL, code) to MongoDB
4. Returns execution results for all users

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
│   │       ├── executeActionForUsersHandler()    ← Calls findActionData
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
│           ├── POST /api/actions/execute       ← Route for findActionData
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

## 🧪 Testing the Execute Route

```bash
# Start server
npm run dev

# Execute action for users (calls findActionData)
curl -X POST http://localhost:3000/api/actions/execute \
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

- ✅ **Route exists:** `POST /api/actions/execute`
- ✅ **Service exists:** `findActionData` in `findActionData.service.ts`
- ✅ **Documented in Swagger:** Under "External Services" tag
- ✅ **Tested in:** `test-api.sh` (would need to add execution test)
- ✅ **File renamed:** `findDataFromAction` → `findActionData` (clearer name)

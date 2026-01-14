# Action Logs (actionLogs)

## 📝 Overview

`actionLogs` is a field in the `Action` model that tracks the **enrichment history** of an action.

**Important:** Do NOT confuse with `ActionExecution`:
- `actionLogs` = History of discovering/enriching the action itself
- `ActionExecution` = History of executing the action on user profiles

---

## 🗄️ Schema

```prisma
model Action {
  ...
  actionLogs  Json[]  @default([])  # Array of log entries
  ...
}
```

Each log entry:
```typescript
{
  timestamp: string;      // ISO timestamp
  step: string;           // "find-url" or "generate-code"
  userId: string;         // GoLogin profile used
  data: object;           // Step-specific data
}
```

---

## 📊 What Gets Logged

### Step 1: Find URL

When calling `POST /api/actions/find-url`:

```json
{
  "timestamp": "2026-01-12T23:00:00.000Z",
  "step": "find-url",
  "userId": "gologin-profile-1",
  "data": {
    "actionURL": "https://twitter.com/like",
    "actionURLTypeVariable": false
  }
}
```

**Added to:** `action.actionLogs` array

---

### Step 2: Generate Code

When calling `POST /api/actions/generate-code`:

```json
{
  "timestamp": "2026-01-12T23:05:00.000Z",
  "step": "generate-code",
  "userId": "gologin-profile-1",
  "data": {
    "code": "button[data-testid='like']"
  }
}
```

**Added to:** `action.actionLogs` array (appended)

---

## 🔍 View Action Logs

### Get Action with Logs

```bash
GET /api/actions/:id
```

```bash
curl http://localhost:3000/api/actions/507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/like",
  "actionURLTypeVariable": false,
  "code": "button[data-testid='like']",
  "actionLogs": [
    {
      "timestamp": "2026-01-12T23:00:00.000Z",
      "step": "find-url",
      "userId": "gologin-profile-1",
      "data": {
        "actionURL": "https://twitter.com/like",
        "actionURLTypeVariable": false
      }
    },
    {
      "timestamp": "2026-01-12T23:05:00.000Z",
      "step": "generate-code",
      "userId": "gologin-profile-1",
      "data": {
        "code": "button[data-testid='like']"
      }
    }
  ],
  "createdAt": "2026-01-12T22:55:00.000Z",
  "updatedAt": "2026-01-12T23:05:00.000Z"
}
```

---

## 🎯 Use Cases

### 1. Audit Trail for Action Discovery
See who discovered the URL and when:
```bash
curl http://localhost:3000/api/actions/507f...
# Check actionLogs array
```

### 2. Track Enrichment Progress
See which steps have been completed:
- Has `find-url` been done? Check for step "find-url" in logs
- Has `generate-code` been done? Check for step "generate-code" in logs

### 3. Multiple Discovery Attempts
If multiple users try to find the same action, all attempts are logged:
```json
{
  "actionLogs": [
    {
      "step": "find-url",
      "userId": "gologin-1",
      "timestamp": "2026-01-12T23:00:00.000Z",
      "data": {...}
    },
    {
      "step": "find-url",
      "userId": "gologin-2",
      "timestamp": "2026-01-12T23:10:00.000Z",
      "data": {...}
    }
  ]
}
```

### 4. Debugging Discovery Issues
If URL discovery fails or gives unexpected results, check logs to see what happened.

---

## 🔄 Update vs Create

### Create Mode (No actionId)

```bash
POST /api/actions/find-url
{
  "actionName": "like",
  "websiteURL": "https://twitter.com",
  "userIds": ["gologin-1"]
}
```

**Result:**
- ✅ Creates new action
- ✅ Sets actionURL and actionURLTypeVariable
- ✅ Initializes actionLogs with first entry
- ✅ Returns new actionId

---

### Update Mode (With actionId)

```bash
POST /api/actions/find-url
{
  "actionId": "507f1f77bcf86cd799439011",
  "userIds": ["gologin-1"]
}
```

**Result:**
- ✅ Updates existing action
- ✅ Updates actionURL and actionURLTypeVariable
- ✅ Appends new entry to actionLogs
- ✅ Returns same actionId

---

## 📋 Example: Complete Enrichment History

```bash
# 1. Create action with find-url
curl -X POST http://localhost:3000/api/actions/find-url \
  -d '{
    "actionName": "like",
    "websiteURL": "https://twitter.com",
    "userIds": ["gologin-1"]
  }'
# Returns: {"actionId": "507f..."}
# actionLogs: [{"step": "find-url", ...}]

# 2. Generate code
curl -X POST http://localhost:3000/api/actions/generate-code \
  -d '{
    "actionId": "507f...",
    "userIds": ["gologin-1"]
  }'
# actionLogs: [{"step": "find-url", ...}, {"step": "generate-code", ...}]

# 3. View complete history
curl http://localhost:3000/api/actions/507f...
# See both steps in actionLogs with timestamps
```

---

## ⚠️ Important Distinction

### actionLogs (Action enrichment)
- **Stored in:** `Action.actionLogs` field (array)
- **Purpose:** Track how action metadata was discovered
- **Contains:** Discovery steps (find-url, generate-code)
- **View via:** `GET /api/actions/:id`

### ActionExecution (Execution logs)
- **Stored in:** `ActionExecution` table (separate)
- **Purpose:** Track when actions were executed on profiles
- **Contains:** Execution results (success/failure)
- **View via:** `GET /api/executions/...`

---

## 🎨 Complete Picture

```
Action {
  id: "507f...",
  actionName: "like",
  actionURL: "...",
  code: "...",
  actionLogs: [                    ← Enrichment history
    {step: "find-url", ...},
    {step: "generate-code", ...}
  ],
  executions: [                    ← Links to execution logs
    ActionExecution { userId: "user-1", ... },
    ActionExecution { userId: "user-2", ... }
  ]
}
```

**Two separate logging systems for two different purposes!**

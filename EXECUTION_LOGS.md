# Logging System

## 📊 Two Types of Logs

### 1. Action Logs (actionLogs) - Enrichment History
Stored in `Action.actionLogs` field - tracks how action data was discovered/enriched.

**Logged when:**
- Finding action URL (`/find-url`)
- Generating Playwright code (`/generate-code`)

**Purpose:** Track the discovery and enrichment process of the action itself.

### 2. Execution Logs (ActionExecution) - Execution History
Stored in separate `ActionExecution` table - tracks when actions are executed on profiles.

**Logged when:**
- Executing action (`/execute`)

**Purpose:** Track when and how actions were executed for users.

---

## 🔍 Action Logs (Enrichment)

### What is Logged

Every enrichment step adds an entry to `action.actionLogs`:

**Example after `/find-url`:**
```json
{
  "timestamp": "2026-01-12T23:00:00.000Z",
  "step": "find-url",
  "userId": "gologin-1",
  "data": {
    "actionURL": "https://twitter.com/like",
    "actionURLTypeVariable": false
  }
}
```

**Example after `/generate-code`:**
```json
{
  "timestamp": "2026-01-12T23:05:00.000Z",
  "step": "generate-code",
  "userId": "gologin-1",
  "data": {
    "code": "button[data-testid='like']"
  }
}
```

### View Action Logs

```bash
# Get action with logs
curl http://localhost:3000/api/actions/507f1f77bcf86cd799439011
```

**Response includes:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "actionLogs": [
    {
      "timestamp": "2026-01-12T23:00:00.000Z",
      "step": "find-url",
      "userId": "gologin-1",
      "data": {...}
    },
    {
      "timestamp": "2026-01-12T23:05:00.000Z",
      "step": "generate-code",
      "userId": "gologin-1",
      "data": {...}
    }
  ]
}
```

---

## 📋 Execution Logs (Separate Table)

Every time an action is executed via `POST /api/actions/execute`, a log entry is automatically created in the `ActionExecution` table.

This provides complete audit trail and analytics for all action executions.

---

## 🗄️ Database Schema

### ActionExecution Model

```prisma
model ActionExecution {
  id          String   @id @default(auto())
  actionId    String   # Reference to Action
  userId      String   # GoLogin profile ID
  success     Boolean  # Execution status
  data        Json?    # Execution result data
  error       String?  # Error message if failed
  executedAt  DateTime @default(now())
  
  action      Action   @relation(fields: [actionId], references: [id], onDelete: Cascade)
}
```

**Indexes:**
- `actionId` - Fast lookups by action
- `userId` - Fast lookups by user
- `executedAt` - Time-based queries

**Cascade Delete:**
When an action is deleted, all its executions are automatically deleted.

---

## 🔄 Automatic Logging

When you execute an action:

```bash
POST /api/actions/execute
{
  "actionId": "507f1f77bcf86cd799439011",
  "userIds": ["user-1", "user-2"]
}
```

**What happens:**
1. Action is executed for each user
2. **Automatically logged** to `ActionExecution` table:
   - ✅ Success: Saves result data
   - ❌ Failure: Saves error message
3. Returns execution results

**Database entries created:** 2 (one per user)

---

## 📋 Query Execution Logs

### Get All Executions

```bash
GET /api/executions
```

```bash
curl http://localhost:3000/api/executions
```

**Response:**
```json
[
  {
    "id": "exec-123",
    "actionId": "507f1f77bcf86cd799439011",
    "userId": "gologin-1",
    "success": true,
    "data": {"executed": true},
    "error": null,
    "executedAt": "2026-01-12T23:00:00.000Z",
    "action": {
      "id": "507f1f77bcf86cd799439011",
      "websiteURL": "https://twitter.com",
      "actionName": "like",
      ...
    }
  }
]
```

---

### Get Executions by Action

```bash
GET /api/executions/action/:actionId
```

```bash
curl http://localhost:3000/api/executions/action/507f1f77bcf86cd799439011
```

Shows all execution logs for a specific action.

---

### Get Executions by User

```bash
GET /api/executions/user/:userId
```

```bash
curl http://localhost:3000/api/executions/user/gologin-profile-1
```

Shows all actions executed by a specific user.

---

### Filter by Success/Failure

**Successful only:**
```bash
GET /api/executions/filter/successful
```

**Failed only:**
```bash
GET /api/executions/filter/failed
```

```bash
curl http://localhost:3000/api/executions/filter/failed
```

---

### Get Statistics

**Global stats:**
```bash
GET /api/executions/stats
```

**Action-specific stats:**
```bash
GET /api/executions/stats?actionId=507f1f77bcf86cd799439011
```

```bash
curl http://localhost:3000/api/executions/stats?actionId=507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "total": 100,
  "successful": 95,
  "failed": 5,
  "successRate": 95.0
}
```

---

## 🗑️ Delete Logs

### Delete Single Execution

```bash
DELETE /api/executions/:id
```

```bash
curl -X DELETE http://localhost:3000/api/executions/exec-123
```

### Auto-Delete with Action

When you delete an action, all its execution logs are automatically deleted (cascade).

```bash
DELETE /api/actions/507f1f77bcf86cd799439011
# Also deletes all executions for this action
```

---

## 📊 Use Cases

### 1. Audit Trail
Track all action executions with timestamp, user, and result.

### 2. Debugging
Filter failed executions to identify issues:
```bash
curl http://localhost:3000/api/executions/filter/failed
```

### 3. Analytics
Get success rate for actions:
```bash
curl http://localhost:3000/api/executions/stats?actionId=507f...
# {"successRate": 95.0}
```

### 4. User Activity
Track what actions a user has executed:
```bash
curl http://localhost:3000/api/executions/user/gologin-profile-1
```

### 5. Action Performance
See all executions for a specific action:
```bash
curl http://localhost:3000/api/executions/action/507f...
```

---

## 🔍 Example: Analyzing an Action

```bash
# 1. Execute action multiple times
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/actions/execute \
    -H "Content-Type: application/json" \
    -d '{
      "actionId": "507f1f77bcf86cd799439011",
      "userIds": ["user-'$i'"]
    }'
done

# 2. Get statistics
curl http://localhost:3000/api/executions/stats?actionId=507f1f77bcf86cd799439011
# {"total": 10, "successful": 9, "failed": 1, "successRate": 90.0}

# 3. Check failed executions
curl http://localhost:3000/api/executions/filter/failed
# See which user failed and why

# 4. Get all executions for this action
curl http://localhost:3000/api/executions/action/507f1f77bcf86cd799439011
# Complete history with timestamps
```

---

## 🎯 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/executions` | All execution logs |
| GET | `/api/executions/:id` | Specific execution |
| GET | `/api/executions/action/:actionId` | By action |
| GET | `/api/executions/user/:userId` | By user |
| GET | `/api/executions/filter/successful` | Successful only |
| GET | `/api/executions/filter/failed` | Failed only |
| GET | `/api/executions/stats` | Statistics (global) |
| GET | `/api/executions/stats?actionId=...` | Statistics (by action) |
| DELETE | `/api/executions/:id` | Delete log |

**Total: 8 new endpoints for execution logs**

---

## 📈 Integration with Existing Workflow

```bash
# 1. Discover actions (AI)
POST /api/actions/generate

# 2. Find URL
POST /api/actions/find-url

# 3. Generate code
POST /api/actions/generate-code

# 4. Execute action (AUTO-LOGGED ✨)
POST /api/actions/execute
# → Creates entries in ActionExecution table

# 5. View execution logs
GET /api/executions/action/{actionId}

# 6. Get stats
GET /api/executions/stats?actionId={actionId}
```

---

## ✅ Benefits

- ✅ **Automatic logging** - No extra code needed
- ✅ **Complete audit trail** - Every execution is recorded
- ✅ **Analytics ready** - Built-in statistics
- ✅ **Debugging friendly** - Filter by success/failure
- ✅ **User tracking** - See what each user executed
- ✅ **Time-based queries** - Ordered by execution time
- ✅ **Clean cascades** - Delete action = delete logs

---

## 🧪 Testing

```bash
# Execute an action
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["user-1", "user-2"]
  }'

# Immediately check logs
curl http://localhost:3000/api/executions/action/507f1f77bcf86cd799439011

# Should see 2 new execution entries!
```

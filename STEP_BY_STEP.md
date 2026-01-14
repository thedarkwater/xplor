# Step-by-Step Guide: Complete Workflow

## 🎯 4-Phase Workflow Overview

```
1. Discover Actions (AI)
   ↓
2. Find URL (Browser)
   ↓
3. Generate Code (Browser)
   ↓
4. Execute (Playwright)
```

---

## Phase 1: Discover Available Actions

**Endpoint:** `POST /api/actions/generate`

**Purpose:** Use AI to discover what actions are available on a website

```bash
curl -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{"websiteURL": "https://twitter.com"}'
```

**Response:**
```json
{
  "actions": ["like", "retweet", "reply", "bookmark", "share"]
}
```

**Next:** Choose an action (e.g., "like") and go to Phase 2

---

## Phase 2: Find Action URL

**Endpoint:** `POST /api/actions/find-url`

**Purpose:** Discover the URL/path for the action

**Option A: Create new action**
```bash
curl -X POST http://localhost:3000/api/actions/find-url \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["gologin-profile-1"],
    "websiteURL": "https://twitter.com"
  }'
```

**Option B: Update existing action**
```bash
curl -X POST http://localhost:3000/api/actions/find-url \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["gologin-profile-1"]
  }'
```

**Response:**
```json
[
  {
    "userId": "gologin-profile-1",
    "success": true,
    "actionId": "507f1f77bcf86cd799439011",
    "data": {
      "actionURL": "https://twitter.com/like"
    }
  }
]
```

**What happened:**
- ✅ Saved to database with:
  - `websiteURL`: "https://twitter.com"
  - `actionName`: "like"
  - `actionURL`: "https://twitter.com/like"
  - `actionURLTypeVariable`: false
  - `code`: "" (empty, will be filled in Phase 3)
  - `actionLogs`: [{step: "find-url", timestamp: "...", data: {...}}]

**Action Logs:** Enrichment is tracked in `actionLogs` array (NOT to be confused with `ActionExecution` for execution logs)

**Next:** Use the `actionId` in Phase 3

---

## Phase 3: Generate Playwright Code

**Endpoint:** `POST /api/actions/generate-code`

**Purpose:** Generate the Playwright code to execute the action

```bash
curl -X POST http://localhost:3000/api/actions/generate-code \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["gologin-profile-1"]
  }'
```

**Response:**
```json
[
  {
    "userId": "gologin-profile-1",
    "success": true,
    "data": {
      "code": "button[data-testid='like']"
    }
  }
]
```

**What happened:**
- ✅ Updated database:
  - `code`: "button[data-testid='like']"

**Validation:**
- ⚠️ This will ERROR if actionURL is empty
- ✅ Requires Phase 2 to be completed first

**Next:** Execute the action in Phase 4

---

## Phase 4: Execute Action

**Endpoint:** `POST /api/actions/execute`

**Purpose:** Actually perform the action using Playwright

```bash
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["gologin-profile-1", "gologin-profile-2"]
  }'
```

**Response:**
```json
[
  {
    "userId": "gologin-profile-1",
    "success": true,
    "data": {"executed": true}
  },
  {
    "userId": "gologin-profile-2",
    "success": true,
    "data": {"executed": true}
  }
]
```

**What happened:**
- ✅ Fetched action from database (actionURL + code)
- ✅ Executed Playwright automation for each user
- ✅ Action was actually performed (e.g., tweet was liked)

---

## 🔄 Complete Example

```bash
# Step 1: Discover actions
ACTIONS=$(curl -s -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{"websiteURL": "https://twitter.com"}')
echo "Available actions: $ACTIONS"

# Step 2: Find URL for "like"
URL_RESULT=$(curl -s -X POST http://localhost:3000/api/actions/find-url \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["gologin-1"],
    "websiteURL": "https://twitter.com"
  }')
echo "URL found: $URL_RESULT"

# Extract actionId
ACTION_ID=$(echo $URL_RESULT | jq -r '.[0].actionId')
echo "Action ID: $ACTION_ID"

# Step 3: Generate Playwright code
CODE_RESULT=$(curl -s -X POST http://localhost:3000/api/actions/generate-code \
  -H "Content-Type: application/json" \
  -d "{
    \"actionId\": \"$ACTION_ID\",
    \"userIds\": [\"gologin-1\"]
  }")
echo "Code generated: $CODE_RESULT"

# Step 4: Execute for multiple users
EXECUTE_RESULT=$(curl -s -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d "{
    \"actionId\": \"$ACTION_ID\",
    \"userIds\": [\"gologin-1\", \"gologin-2\", \"gologin-3\"]
  }")
echo "Execution result: $EXECUTE_RESULT"
```

---

## 📊 Database State After Each Phase

### After Phase 1 (Discover)
**Database:** No changes (AI discovery only)

### After Phase 2 (Find URL)
```javascript
{
  id: "507f1f77bcf86cd799439011",
  websiteURL: "https://twitter.com",
  actionName: "like",
  actionURL: "https://twitter.com/like",  // ✅ Filled
  code: "",                                 // ⏳ Empty
  createdAt: "2026-01-12T...",
  updatedAt: "2026-01-12T..."
}
```

### After Phase 3 (Generate Code)
```javascript
{
  id: "507f1f77bcf86cd799439011",
  websiteURL: "https://twitter.com",
  actionName: "like",
  actionURL: "https://twitter.com/like",      // ✅ Filled
  code: "button[data-testid='like']",         // ✅ Filled
  createdAt: "2026-01-12T...",
  updatedAt: "2026-01-12T..." // Updated
}
```

### After Phase 4 (Execute)
**Database:** No changes (execution doesn't modify the action)

---

## ⚠️ Common Errors

### Phase 3 Error: Missing actionURL
```json
{
  "error": "Action 507f... does not have an actionURL. Please run findActionURL first."
}
```
**Solution:** Run Phase 2 first

### Phase 4 Error: Missing code
If code is empty, execution may fail or use wrong selector
**Solution:** Run Phase 3 first

---

## 🎯 Why 2 Separate Steps for Discovery?

**Phase 2 (Find URL):**
- Fast - just finds the URL
- No Playwright trace
- Can be done quickly for many actions

**Phase 3 (Generate Code):**
- Slower - generates actual code
- More precise
- Can be run only for actions you need
- Validates URL exists first

**Benefits:**
- Modular workflow
- Better error handling
- Can find URLs in bulk, then generate code selectively
- Clear separation of concerns

---

## 🚀 Alternative: Manual Entry

You can skip Phases 2-3 and create actions manually:

```bash
curl -X POST http://localhost:3000/api/actions \
  -H "Content-Type: application/json" \
  -d '{
    "websiteURL": "https://twitter.com",
    "actionName": "like",
    "actionURL": "https://twitter.com/like",
    "code": "button[data-testid=\"like\"]"
  }'
```

Then execute directly with the returned ID.

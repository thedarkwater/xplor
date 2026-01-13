# REST API Documentation

## Base URL

```
http://localhost:3000
```

## Swagger Documentation

Interactive API documentation is available at:

```
http://localhost:3000/api-docs
```

---

## Endpoints

### Health Check

```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-12T22:00:00.000Z"
}
```

---

## External Services

### Generate Actions from Website

```http
POST /api/actions/generate
```

Generates available actions for a website using external AI API.

**Request Body:**
```json
{
  "websiteURL": "https://instagram.com"
}
```

**Response (200 OK):**
```json
{
  "actions": ["like", "comment", "follow", "share", "save"]
}
```

**Response (400 Bad Request):**
```json
{
  "error": "websiteURL is required"
}
```

---

### Find Action URL (Step 1 of 2)

```http
POST /api/actions/find-url
```

Discovers the URL/path for an action using browser automation.
Saves to database with actionURL but leaves code empty for next step.

**Request Body:**
```json
{
  "actionName": "like",
  "userIds": ["user-id-1"],
  "websiteURL": "https://twitter.com"
}
```

**Response (200 OK):**
```json
[
  {
    "userId": "user-id-1",
    "success": true,
    "actionId": "507f1f77bcf86cd799439011",
    "data": {
      "actionURL": "https://twitter.com/like"
    }
  }
]
```

**What it does:**
1. Opens browser with GoLogin profile
2. Navigates to the website
3. Finds the URL/path for the action
4. **Saves to MongoDB** with actionURL, code = ""
5. Returns actionId for Step 2

**Response (400 Bad Request):**
```json
{
  "error": "actionName, userIds (array), and websiteURL are required"
}
```

---

### Generate Playwright Code (Step 2 of 2)

```http
POST /api/actions/generate-code
```

Generates Playwright code/selector for an action that already has an actionURL.
Updates the code field in database.

**Request Body:**
```json
{
  "actionId": "507f1f77bcf86cd799439011",
  "userIds": ["user-id-1"]
}
```

**Response (200 OK):**
```json
[
  {
    "userId": "user-id-1",
    "success": true,
    "data": {
      "code": "button[data-testid='like']"
    }
  }
]
```

**What it does:**
1. Fetches action from database by ID
2. **Validates actionURL exists** (errors if missing)
3. Opens browser and navigates to actionURL
4. Generates Playwright code to execute the action
5. **Updates MongoDB** with the generated code
6. Returns the code

**Response (400 Bad Request):**
```json
{
  "error": "Action 507f1f77bcf86cd799439011 does not have an actionURL. Please run findActionURL first."
}
```

**Response (404 Not Found):**
```json
{
  "error": "Action with id 507f1f77bcf86cd799439011 not found"
}
```

---

### Execute Action

```http
POST /api/actions/execute
```

Executes the action for multiple users using Playwright automation.

**Request Body:**
```json
{
  "actionId": "507f1f77bcf86cd799439011",
  "userIds": ["gologin-profile-1", "gologin-profile-2"]
}
```

**Response (200 OK):**
```json
[
  {
    "userId": "gologin-profile-1",
    "success": true,
    "data": {
      "executed": true
    }
  },
  {
    "userId": "gologin-profile-2",
    "success": true,
    "data": {
      "executed": true
    }
  }
]
```

**What it does:**
1. Fetches action from database by ID
2. For each user profile (GoLogin ID):
3. Calls Darkwater API `/execute-playwright`
4. Executes Playwright actions with the action code
5. Handles captcha triggers
6. Returns execution results

**Response (400 Bad Request):**
```json
{
  "error": "actionId and userIds (array) are required"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Action with id 507f1f77bcf86cd799439011 not found"
}
```

---

## CRUD Operations

### Create Action

```http
POST /api/actions
```

**Request Body (Simple String Code):**
```json
{
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/like",
  "code": "button[data-testid=\"like\"]"
}
```

**Request Body (Complex JSON Code):**
```json
{
  "websiteURL": "https://tiktok.com",
  "actionName": "like",
  "actionURL": "https://tiktok.com",
  "code": [
    {
      "click": {"index": 580},
      "interacted_element": {
        "node_name": "BUTTON",
        "attributes": {"aria-label": "Like"},
        "x_path": "html/body/div[1]/button"
      }
    },
    {
      "done": {"text": "Success", "success": true}
    }
  ]
}
```

**Response (201 Created):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/like",
  "code": "button[data-testid=\"like\"]",
  "createdAt": "2026-01-12T22:00:00.000Z",
  "updatedAt": "2026-01-12T22:00:00.000Z"
}
```

---

### Get All Actions

```http
GET /api/actions
```

**Response (200 OK):**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "websiteURL": "https://twitter.com",
    "actionName": "like",
    "actionURL": "https://twitter.com/like",
    "code": "button[data-testid=\"like\"]",
    "createdAt": "2026-01-12T22:00:00.000Z",
    "updatedAt": "2026-01-12T22:00:00.000Z"
  }
]
```

---

### Get Action by ID

```http
GET /api/actions/:id
```

**Parameters:**
- `id` - Action ID (MongoDB ObjectId)

**Response (200 OK):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/like",
  "code": "button[data-testid=\"like\"]",
  "createdAt": "2026-01-12T22:00:00.000Z",
  "updatedAt": "2026-01-12T22:00:00.000Z"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Action not found"
}
```

---

### Get Actions by Website

```http
GET /api/actions/website/:websiteURL
```

**Parameters:**
- `websiteURL` - Website URL (URL encoded)

**Example:**
```http
GET /api/actions/website/https%3A%2F%2Ftwitter.com
```

**Response (200 OK):**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "websiteURL": "https://twitter.com",
    "actionName": "like",
    "actionURL": "https://twitter.com/like",
    "code": "button[data-testid=\"like\"]",
    "createdAt": "2026-01-12T22:00:00.000Z",
    "updatedAt": "2026-01-12T22:00:00.000Z"
  },
  {
    "id": "507f1f77bcf86cd799439012",
    "websiteURL": "https://twitter.com",
    "actionName": "share",
    "actionURL": "https://twitter.com/share",
    "code": "button[data-testid=\"share\"]",
    "createdAt": "2026-01-12T22:00:00.000Z",
    "updatedAt": "2026-01-12T22:00:00.000Z"
  }
]
```

---

### Update Action

```http
PUT /api/actions/:id
```

**Parameters:**
- `id` - Action ID (MongoDB ObjectId)

**Request Body (all fields optional):**
```json
{
  "code": "button[aria-label=\"Like\"]",
  "actionURL": "https://twitter.com/i/like"
}
```

**Response (200 OK):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/i/like",
  "code": "button[aria-label=\"Like\"]",
  "createdAt": "2026-01-12T22:00:00.000Z",
  "updatedAt": "2026-01-12T22:05:00.000Z"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Action not found"
}
```

---

### Delete Action

```http
DELETE /api/actions/:id
```

**Parameters:**
- `id` - Action ID (MongoDB ObjectId)

**Response (200 OK):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/like",
  "code": "button[data-testid=\"like\"]",
  "createdAt": "2026-01-12T22:00:00.000Z",
  "updatedAt": "2026-01-12T22:00:00.000Z"
}
```

**Response (404 Not Found):**
```json
{
  "error": "Action not found"
}
```

---

### Search Actions

```http
GET /api/actions/search/:term
```

**Parameters:**
- `term` - Search term

**Example:**
```http
GET /api/actions/search/twitter
```

**Response (200 OK):**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "websiteURL": "https://twitter.com",
    "actionName": "like",
    "actionURL": "https://twitter.com/like",
    "code": "button[data-testid=\"like\"]",
    "createdAt": "2026-01-12T22:00:00.000Z",
    "updatedAt": "2026-01-12T22:00:00.000Z"
  }
]
```

---

## CURL Examples

### External Services

#### Generate Actions from Website

```bash
curl -X POST http://localhost:3000/api/actions/generate \
  -H "Content-Type: application/json" \
  -d '{
    "websiteURL": "https://instagram.com"
  }'
```

#### Find Action URL (Step 1)

```bash
curl -X POST http://localhost:3000/api/actions/find-url \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["user-id-1"],
    "websiteURL": "https://twitter.com"
  }'
```

#### Generate Playwright Code (Step 2)

```bash
curl -X POST http://localhost:3000/api/actions/generate-code \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["user-id-1"]
  }'
```

#### Execute Action

```bash
curl -X POST http://localhost:3000/api/actions/execute \
  -H "Content-Type: application/json" \
  -d '{
    "actionId": "507f1f77bcf86cd799439011",
    "userIds": ["user-id-1", "user-id-2"]
  }'
```

### CRUD Operations

#### Create Action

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

### Get All Actions

```bash
curl http://localhost:3000/api/actions
```

### Get Action by ID

```bash
curl http://localhost:3000/api/actions/507f1f77bcf86cd799439011
```

### Update Action

```bash
curl -X PUT http://localhost:3000/api/actions/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{
    "code": "button[aria-label=\"Like\"]"
  }'
```

### Delete Action

```bash
curl -X DELETE http://localhost:3000/api/actions/507f1f77bcf86cd799439011
```

### Search Actions

```bash
curl http://localhost:3000/api/actions/search/twitter
```

### Get Actions by Website

```bash
# URL encode the website URL
curl http://localhost:3000/api/actions/website/https%3A%2F%2Ftwitter.com
```

---

## Error Responses

All endpoints may return the following error format:

```json
{
  "error": "Error message here"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error

---

## Testing with HTTPie

```bash
# Install HTTPie
brew install httpie  # macOS
# or
pip install httpie

# Generate actions from website
http POST :3000/api/actions/generate \
  websiteURL=https://instagram.com

# Find action URL (Step 1)
http POST :3000/api/actions/find-url \
  actionName=like \
  userIds:='["user1"]' \
  websiteURL=https://twitter.com

# Generate Playwright code (Step 2)
http POST :3000/api/actions/generate-code \
  actionId=507f1f77bcf86cd799439011 \
  userIds:='["user1"]'

# Execute action
http POST :3000/api/actions/execute \
  actionId=507f1f77bcf86cd799439011 \
  userIds:='["user1", "user2"]'

# Create action
http POST :3000/api/actions \
  websiteURL=https://twitter.com \
  actionName=like \
  actionURL=https://twitter.com/like \
  code='button[data-testid="like"]'

# Get all actions
http :3000/api/actions

# Search
http :3000/api/actions/search/twitter
```

---

## Complete API Summary

| Method | Endpoint | Description | Tag |
|--------|----------|-------------|-----|
| POST | `/api/actions/generate` | Generate actions from website (AI) | External Services |
| POST | `/api/actions/find-url` | Find action URL (Step 1 of 2) | External Services |
| POST | `/api/actions/generate-code` | Generate Playwright code (Step 2 of 2) | External Services |
| POST | `/api/actions/execute` | Execute action for users | Action Execution |
| POST | `/api/actions` | Create new action | Actions |
| GET | `/api/actions` | Get all actions | Actions |
| GET | `/api/actions/:id` | Get action by ID | Actions |
| GET | `/api/actions/website/:websiteURL` | Get actions by website | Actions |
| PUT | `/api/actions/:id` | Update action | Actions |
| DELETE | `/api/actions/:id` | Delete action | Actions |
| GET | `/api/actions/search/:term` | Search actions | Actions |
| GET | `/health` | Health check | System |
| GET | `/api-docs` | Swagger UI | Documentation |

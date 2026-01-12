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

### Find Action Data (Discover Paths & Selectors)

```http
POST /api/actions/find-data
```

Discovers and enriches action data by finding the actionURL and CSS selectors needed to execute an action. 
Uses browser automation to analyze the website and saves the discovered data to the database.

**Important:** This does NOT execute the action - it only discovers the technical details needed to execute it later.

**Request Body:**
```json
{
  "actionName": "like",
  "userIds": ["user-id-1", "user-id-2"],
  "websiteURL": "https://twitter.com"
}
```

**Response (200 OK):**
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

**What it does:**
1. For each user profile (GoLogin ID)
2. Opens browser and navigates to the website
3. Finds the path/URL for the action
4. Discovers the CSS selector or code to trigger the action
5. Saves the discovered data (actionURL, code) to MongoDB
6. Returns the enriched data for all users

**Response (400 Bad Request):**
```json
{
  "error": "actionName, userIds (array), and websiteURL are required"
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

**Request Body:**
```json
{
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/like",
  "code": "button[data-testid=\"like\"]"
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

#### Find Action Data

```bash
curl -X POST http://localhost:3000/api/actions/find-data \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "userIds": ["user-id-1", "user-id-2"],
    "websiteURL": "https://twitter.com"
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

# Find action data (discover paths & selectors)
http POST :3000/api/actions/find-data \
  actionName=like \
  userIds:='["user1", "user2"]' \
  websiteURL=https://twitter.com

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
| POST | `/api/actions/find-data` | Find action data (paths, selectors) | External Services |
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

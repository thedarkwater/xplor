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

### Create Action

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

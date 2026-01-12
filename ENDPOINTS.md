# API Endpoints Reference

Quick reference for all available endpoints.

---

## 🌐 External Services (AI & Automation)

### Generate Actions from Website

```http
POST /api/actions/generate
```

**Description:** Uses AI to discover available actions on a website

**Request:**
```json
{
  "websiteURL": "https://instagram.com"
}
```

**Response:**
```json
{
  "actions": ["like", "comment", "follow", "share", "save"]
}
```

---

### Execute Action for Users

```http
POST /api/actions/execute
```

**Description:** Executes an action for multiple users using browser automation

**Request:**
```json
{
  "actionName": "like",
  "userIds": ["user-id-1", "user-id-2"],
  "websiteURL": "https://twitter.com"
}
```

**Response:**
```json
[
  {
    "userId": "user-id-1",
    "success": true,
    "data": {
      "actionURL": "https://twitter.com/like",
      "code": "button[data-testid='like']"
    }
  }
]
```

---

## 📝 CRUD Operations

### Create Action

```http
POST /api/actions
```

**Request:**
```json
{
  "websiteURL": "https://twitter.com",
  "actionName": "like",
  "actionURL": "https://twitter.com/like",
  "code": "button[data-testid='like']"
}
```

---

### Get All Actions

```http
GET /api/actions
```

---

### Get Action by ID

```http
GET /api/actions/:id
```

---

### Get Actions by Website

```http
GET /api/actions/website/:websiteURL
```

*Note: URL must be URL-encoded*

---

### Update Action

```http
PUT /api/actions/:id
```

**Request:**
```json
{
  "code": "button[aria-label='Like']"
}
```

---

### Delete Action

```http
DELETE /api/actions/:id
```

---

### Search Actions

```http
GET /api/actions/search/:term
```

---

## 🔧 System

### Health Check

```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-12T23:00:00.000Z"
}
```

---

### API Documentation

```http
GET /api-docs
```

Interactive Swagger UI for testing all endpoints

---

## 📊 Summary

| Category | Endpoints | Description |
|----------|-----------|-------------|
| **External Services** | 2 | AI generation & browser automation |
| **CRUD Operations** | 7 | Database operations |
| **System** | 2 | Health & docs |
| **Total** | **11** | Complete REST API |

---

## 🚀 Quick Test

```bash
# Start server
npm run dev

# Run all tests
./test-api.sh

# Open Swagger UI
open http://localhost:3000/api-docs
```

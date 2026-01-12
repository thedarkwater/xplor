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

### Find Action URL (Step 1)

```http
POST /api/actions/find-url
```

**Description:** Discovers the URL/path for an action

**Request:**
```json
{
  "actionName": "like",
  "userIds": ["user-id-1"],
  "websiteURL": "https://twitter.com"
}
```

**Response:**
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
- Opens browser and navigates to website
- Finds the URL/path for the action
- Saves to MongoDB with actionURL, code = ""
- Returns actionId for Step 2

---

### Generate Playwright Code (Step 2)

```http
POST /api/actions/generate-code
```

**Description:** Generates Playwright code for an action (requires actionURL from Step 1)

**Request:**
```json
{
  "actionId": "507f1f77bcf86cd799439011",
  "userIds": ["user-id-1"]
}
```

**Response:**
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
- Fetches action from DB (must have actionURL)
- Generates Playwright code/selector
- Updates MongoDB with the code
- Errors if actionURL is missing

---

## ⚡ Action Execution

### Execute Action

```http
POST /api/actions/execute
```

**Description:** Executes the action for multiple users using Playwright automation

**Request:**
```json
{
  "actionId": "507f1f77bcf86cd799439011",
  "userIds": ["gologin-profile-1", "gologin-profile-2"]
}
```

**Response:**
```json
[
  {
    "userId": "gologin-profile-1",
    "success": true,
    "data": {
      "executed": true
    }
  }
]
```

**What it does:**
- Fetches action code from database
- Executes Playwright automation via Darkwater API
- Uses GoLogin browser profiles
- Handles captcha triggers automatically
- Returns execution results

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
| **External Services** | 3 | AI generation + 2-step action discovery |
| **Action Execution** | 1 | Execute actions with Playwright |
| **CRUD Operations** | 7 | Database operations |
| **System** | 2 | Health & docs |
| **Total** | **13** | Complete REST API |

**Complete workflow available:**
1. Discover actions (AI)
2. Find action URL (browser automation - Step 1)
3. Generate Playwright code (browser automation - Step 2)
4. Execute actions (Playwright automation)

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

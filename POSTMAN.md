# Postman Setup Guide

## 📥 Import into Postman

### Method 1: Import Collection File

1. Open Postman
2. Click **Import** button (top left)
3. Select **Choose Files**
4. Import `postman_collection.json`
5. (Optional) Import `postman_environment.json` for environment variables

### Method 2: Import from URL

If you have the collection hosted online, you can import via URL.

---

## 📁 Files Included

### 1. `postman_collection.json`
Complete API collection with all 13 endpoints organized by category:
- **System** (1 endpoint)
- **External Services** (3 endpoints)
- **Action Execution** (1 endpoint)
- **CRUD Operations** (7 endpoints)

### 2. `postman_environment.json`
Environment variables for easy configuration:
- `baseUrl`: API base URL (default: http://localhost:3000)
- `actionId`: Placeholder for action IDs
- `gologinProfileId`: GoLogin profile ID
- `websiteURL`: Target website URL

---

## 🔧 Setup Environment

After importing the environment:

1. Click the **Environments** tab (left sidebar)
2. Select **Xplor Environment**
3. Update variables with your values:
   - `baseUrl`: Your API server URL
   - `gologinProfileId`: Your GoLogin profile ID
   - `websiteURL`: Website you want to test

---

## 🚀 Quick Start Workflow

### 1. Test Health Check
```
GET {{baseUrl}}/health
```
Should return: `{"status": "ok", ...}`

### 2. Discover Actions
```
POST {{baseUrl}}/api/actions/generate
Body: {"websiteURL": "{{websiteURL}}"}
```

### 3. Find Action URL (Step 1)
```
POST {{baseUrl}}/api/actions/find-url
Body: {
  "actionName": "like",
  "userIds": ["{{gologinProfileId}}"],
  "websiteURL": "{{websiteURL}}"
}
```
**Copy the `actionId` from response and save it to environment variable**

### 4. Generate Playwright Code (Step 2)
```
POST {{baseUrl}}/api/actions/generate-code
Body: {
  "actionId": "{{actionId}}",
  "userIds": ["{{gologinProfileId}}"]
}
```

### 5. Execute Action
```
POST {{baseUrl}}/api/actions/execute
Body: {
  "actionId": "{{actionId}}",
  "userIds": ["{{gologinProfileId}}"]
}
```

---

## 📝 Collection Structure

```
Xplor API
├── System
│   └── Health Check
├── External Services
│   ├── Generate Actions (AI)
│   ├── Find Action URL (Step 1)
│   └── Generate Playwright Code (Step 2)
├── Action Execution
│   └── Execute Action
└── CRUD Operations
    ├── Create Action
    ├── Get All Actions
    ├── Get Action by ID
    ├── Get Actions by Website
    ├── Update Action
    ├── Delete Action
    └── Search Actions
```

---

## 🎯 Using Variables

### In Request URLs
Use `{{variableName}}`:
```
{{baseUrl}}/api/actions/{{actionId}}
```

### In Request Bodies
Use `{{variableName}}`:
```json
{
  "actionId": "{{actionId}}",
  "websiteURL": "{{websiteURL}}"
}
```

### Setting Variables from Response

Add to **Tests** tab in Postman:
```javascript
// Save actionId from response
const response = pm.response.json();
if (response[0] && response[0].actionId) {
  pm.environment.set("actionId", response[0].actionId);
}
```

---

## 🔄 Complete Workflow Example

### Step-by-Step with Auto-Variables

1. **Generate Actions**
   - Request: `POST /api/actions/generate`
   - Manual: Copy desired action name

2. **Find URL**
   - Request: `POST /api/actions/find-url`
   - Test Script:
     ```javascript
     const response = pm.response.json();
     pm.environment.set("actionId", response[0].actionId);
     ```

3. **Generate Code**
   - Request: `POST /api/actions/generate-code`
   - Uses `{{actionId}}` automatically

4. **Execute**
   - Request: `POST /api/actions/execute`
   - Uses `{{actionId}}` automatically

---

## 📊 Example Responses

### Health Check
```json
{
  "status": "ok",
  "timestamp": "2026-01-12T23:00:00.000Z"
}
```

### Generate Actions
```json
{
  "actions": ["like", "comment", "follow", "share"]
}
```

### Find URL (Step 1)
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

### Generate Code (Step 2)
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

### Execute Action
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

---

## 🛠️ Tips & Tricks

### 1. Pre-request Scripts
Add to collection/folder level to run before each request:
```javascript
// Log request
console.log(`Making request to: ${pm.request.url}`);
```

### 2. Test Scripts
Validate responses:
```javascript
// Check status code
pm.test("Status is 200", function () {
  pm.response.to.have.status(200);
});

// Check response structure
pm.test("Response has success field", function () {
  const response = pm.response.json();
  pm.expect(response[0]).to.have.property('success');
});
```

### 3. Chain Requests
Use Postman's Collection Runner to execute workflow automatically:
1. Select collection
2. Click **Run** button
3. Select environment
4. Click **Run Xplor API**

### 4. Export Updated Collection
After making changes:
1. Right-click collection
2. **Export**
3. Choose format v2.1
4. Save to project folder

---

## 🔐 Authentication (Future)

If authentication is added later, you can add auth to the collection:

1. Edit collection
2. **Authorization** tab
3. Choose type (Bearer Token, API Key, etc.)
4. Add to environment variables

---

## 📚 Additional Resources

- [Postman Documentation](https://learning.postman.com/docs/)
- [Postman Variables Guide](https://learning.postman.com/docs/sending-requests/variables/)
- [Postman Tests Guide](https://learning.postman.com/docs/writing-scripts/test-scripts/)

---

## ✅ Verification Checklist

- [ ] Imported `postman_collection.json`
- [ ] Imported `postman_environment.json`
- [ ] Selected environment (top right dropdown)
- [ ] Updated `baseUrl` to your server
- [ ] Tested Health Check endpoint
- [ ] Tested complete workflow (4 phases)

---

## 🎯 Quick Test Commands

All endpoints ready to test in Postman:
- ✅ 1 System endpoint
- ✅ 3 External Service endpoints
- ✅ 1 Execution endpoint
- ✅ 7 CRUD endpoints
- **Total: 13 endpoints**

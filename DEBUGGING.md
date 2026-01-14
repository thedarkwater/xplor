# Debugging Guide

## 🔍 Common Issues

### Issue: /find-url doesn't save to database

**Symptoms:**
- Call `POST /api/actions/find-url` returns success
- But no action is created in database
- `actionId` is undefined in response

**Possible Causes:**

#### 1. API Response Missing actionURL

The service only saves to database if `data.actionURL` exists.

**Check the response:**
```bash
curl -X POST http://localhost:3000/api/actions/find-url \
  -H "Content-Type: application/json" \
  -d '{
    "actionName": "like",
    "websiteURL": "https://twitter.com",
    "userIds": ["gologin-1"]
  }' | jq
```

**Expected response with actionURL:**
```json
[
  {
    "userId": "gologin-1",
    "success": true,
    "actionId": "507f1f77bcf86cd799439011",  ← Should have this
    "data": {
      "actionURL": "https://twitter.com/like",  ← Must have this
      "actionURLTypeVariable": false
    }
  }
]
```

**If response is:**
```json
{
  "success": true,
  "data": {}  ← Missing actionURL
}
```

Then the database save is skipped.

---

#### 2. Response Format Issue

The service tries to handle two formats:

**Format 1 (direct):**
```json
{
  "actionURL": "...",
  "actionURLTypeVariable": false
}
```

**Format 2 (nested):**
```json
{
  "results": {
    "actionURL": "...",
    "actionURLTypeVariable": false
  }
}
```

If your API returns a different format, update the parsing logic.

---

#### 3. Darkwater API Not Responding

**Check environment variable:**
```bash
echo $DARKWATER_URL
# Should output: http://localhost:8002 (or your API URL)
```

**Check if Darkwater API is running:**
```bash
curl http://localhost:8002/health
# Should return success
```

---

#### 4. Check Server Logs

When running `npm run dev`, look for error logs:

```
Failed to save action: {
  responseOk: true,
  hasActionURL: false,  ← This indicates missing actionURL
  data: {...}
}
```

This log is output when the save is skipped.

---

## 🛠️ Debugging Steps

### Step 1: Check Response Format

Add temporary logging to see what the API returns:

```bash
# In another terminal while server is running
tail -f logs/server.log  # or check console output
```

### Step 2: Test Darkwater API Directly

```bash
curl -X POST http://localhost:8002/action \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "va sur https://twitter.com, trouves le lien permettant de faire l'\''action like",
    "browser": {
      "provider": "gologin",
      "profilId": "692570e11ad1758cb988e897",
      "headless": false
    },
    "save_playwright_trace": false
  }'
```

Check if this returns `actionURL` in the response.

### Step 3: Check Database

```bash
# Open Prisma Studio
npm run prisma:studio

# Or query directly
curl http://localhost:3000/api/actions
```

### Step 4: Verify Prompt Format

The prompt sent to Darkwater is:
```
va sur ${websiteURL}, trouves le lien permettant de faire l'action "${actionName}". 
Essai de savoir si l'URL trouvée est generique (si elle peut varier ou pas, par ex en contenant un id autre que celui de l'utilisateur) 
Renvoie le resultat en JSON comme ca => results: { actionURL: string, actionURLTypeVariable: false }"
```

Make sure the AI returns JSON in this exact format.

---

## 🔧 Quick Fixes

### Fix 1: Update Response Parsing

If your API returns a different format, update `findActionURL.service.ts`:

```typescript
// Add your custom parsing logic
if (rawData.yourCustomField) {
  data = rawData.yourCustomField;
}
```

### Fix 2: Force Save Even Without actionURLTypeVariable

```typescript
// Change line 84 to save even if only actionURL exists
if (response.ok && data.actionURL) {
  // Will save with actionURLTypeVariable = null
}
```

### Fix 3: Add More Logging

```typescript
console.log('Raw API response:', rawData);
console.log('Parsed data:', data);
console.log('Will save:', response.ok && data.actionURL);
```

---

## 📋 Checklist

When `/find-url` doesn't save to database:

- [ ] Response is `ok` (status 200-299)
- [ ] Response contains `actionURL` field
- [ ] `actionURL` is not empty string
- [ ] DARKWATER_URL environment variable is set
- [ ] Darkwater API is running and accessible
- [ ] MongoDB is running
- [ ] Prisma client is generated (`npm run prisma:generate`)

---

## 🧪 Test with Mock Data

Create an action manually to verify database works:

```bash
curl -X POST http://localhost:3000/api/actions \
  -H "Content-Type: application/json" \
  -d '{
    "websiteURL": "https://twitter.com",
    "actionName": "test",
    "actionURL": "https://twitter.com/test",
    "code": "test"
  }'
```

If this works, the database connection is fine. The issue is with the API response parsing.

---

## 📞 Get Help

If still not working:

1. Check server console logs for errors
2. Verify API response format matches expected structure
3. Test Darkwater API directly (see Step 2)
4. Check MongoDB connection
5. Verify Prisma schema is in sync (`npm run prisma:generate`)

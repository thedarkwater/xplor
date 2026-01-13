# API Documentation

## Action Service CRUD Operations

### Overview

The Action Service provides complete CRUD (Create, Read, Update, Delete) operations for managing website actions in the database.

---

## Types

```typescript
interface CreateActionInput {
  websiteURL: string;
  actionName: string;
  actionURL: string;
  code: string | object | array; // Can be simple string or complex JSON structure
}

interface UpdateActionInput {
  websiteURL?: string;
  actionName?: string;
  actionURL?: string;
  code?: string | object | array; // Can be simple string or complex JSON structure
}
```

---

## CREATE

### `createAction(data: CreateActionInput)`

Creates a new action in the database.

**Parameters:**
- `data.websiteURL` - The target website URL
- `data.actionName` - Name of the action (e.g., "like", "follow")
- `data.actionURL` - URL to perform the action
- `data.code` - Playwright code (can be string, object, or array)

**Returns:** `Promise<Action>`

**Example with simple string:**
```typescript
const action = await createAction({
  websiteURL: 'https://twitter.com',
  actionName: 'like',
  actionURL: 'https://twitter.com/like',
  code: 'button[data-testid="like"]'
});
```

**Example with complex JSON:**
```typescript
const action = await createAction({
  websiteURL: 'https://tiktok.com',
  actionName: 'like',
  actionURL: 'https://tiktok.com',
  code: [
    {
      click: { index: 580 },
      interacted_element: {
        node_name: "BUTTON",
        attributes: { "aria-label": "Like" },
        x_path: "html/body/div[1]/button"
      }
    },
    {
      done: { text: "Success", success: true }
    }
  ]
});
```

---

## READ

### `getActionById(id: string)`

Retrieves a single action by its ID.

**Parameters:**
- `id` - The action ID (MongoDB ObjectId)

**Returns:** `Promise<Action | null>`

**Example:**
```typescript
const action = await getActionById('507f1f77bcf86cd799439011');
```

---

### `getAllActions()`

Retrieves all actions from the database, ordered by creation date (newest first).

**Returns:** `Promise<Action[]>`

**Example:**
```typescript
const actions = await getAllActions();
// Returns: [{ id: '...', websiteURL: '...', ... }, ...]
```

---

### `getActionsByWebsite(websiteURL: string)`

Retrieves all actions for a specific website.

**Parameters:**
- `websiteURL` - The website URL to filter by

**Returns:** `Promise<Action[]>`

**Example:**
```typescript
const twitterActions = await getActionsByWebsite('https://twitter.com');
// Returns: [{ actionName: 'like', ... }, { actionName: 'share', ... }]
```

---

### `getActionByWebsiteAndName(websiteURL: string, actionName: string)`

Retrieves the most recent action matching both website URL and action name.

**Parameters:**
- `websiteURL` - The website URL
- `actionName` - The action name

**Returns:** `Promise<Action | null>`

**Example:**
```typescript
const likeAction = await getActionByWebsiteAndName('https://twitter.com', 'like');
// Returns: { id: '...', websiteURL: 'https://twitter.com', actionName: 'like', ... }
```

---

## UPDATE

### `updateAction(id: string, data: UpdateActionInput)`

Updates an existing action with new values.

**Parameters:**
- `id` - The action ID to update
- `data` - Object containing fields to update (all optional)

**Returns:** `Promise<Action>`

**Example:**
```typescript
const updated = await updateAction('507f1f77bcf86cd799439011', {
  code: 'button[aria-label="Like"]',
  actionURL: 'https://twitter.com/i/like'
});
```

---

## DELETE

### `deleteAction(id: string)`

Deletes a single action by ID.

**Parameters:**
- `id` - The action ID to delete

**Returns:** `Promise<Action>`

**Example:**
```typescript
const deleted = await deleteAction('507f1f77bcf86cd799439011');
```

---

### `deleteActionsByWebsite(websiteURL: string)`

Deletes all actions for a specific website.

**Parameters:**
- `websiteURL` - The website URL

**Returns:** `Promise<{ count: number }>`

**Example:**
```typescript
const result = await deleteActionsByWebsite('https://twitter.com');
// Returns: { count: 5 }
```

---

## UTILITIES

### `countActionsByWebsite(websiteURL: string)`

Counts the number of actions for a specific website.

**Parameters:**
- `websiteURL` - The website URL

**Returns:** `Promise<number>`

**Example:**
```typescript
const count = await countActionsByWebsite('https://twitter.com');
// Returns: 12
```

---

### `searchActions(searchTerm: string)`

Searches for actions matching the search term in websiteURL, actionName, or actionURL fields.

**Parameters:**
- `searchTerm` - The term to search for

**Returns:** `Promise<Action[]>`

**Example:**
```typescript
const results = await searchActions('twitter');
// Returns all actions containing 'twitter' in any field
```

---

## External Services

### `getWebsiteActions(websiteURL: string)`

Fetches available actions for a website from the external generator API.

**Parameters:**
- `websiteURL` - The website URL to analyze

**Returns:** `Promise<any>`

**Example:**
```typescript
const actions = await getWebsiteActions('https://instagram.com');
// Returns: { actions: ['like', 'comment', 'follow', ...] }
```

---

### `findActionData(actionName: string, userArray: string[], websiteURL: string)`

Finds and saves action data by executing actions for multiple users.

**Parameters:**
- `actionName` - The action to perform
- `userArray` - Array of user IDs (GoLogin profile IDs)
- `websiteURL` - The target website

**Returns:** `Promise<ActionResult[]>`

**Example:**
```typescript
const results = await findActionData('like', ['user1', 'user2'], 'https://twitter.com');
// Returns: [
//   { userId: 'user1', success: true, data: { ... } },
//   { userId: 'user2', success: true, data: { ... } }
// ]
```

---

## Complete Usage Example

```typescript
import {
  connectDB,
  disconnectDB,
  createAction,
  getActionsByWebsite,
  updateAction,
  deleteAction,
  searchActions,
  getWebsiteActions,
  findActionData
} from 'xplor';

async function main() {
  try {
    await connectDB();

    // 1. Get actions from external API
    const apiActions = await getWebsiteActions('https://twitter.com');
    
    // 2. Create actions in database
    const action = await createAction({
      websiteURL: 'https://twitter.com',
      actionName: 'like',
      actionURL: 'https://twitter.com/like',
      code: 'button[data-testid="like"]'
    });

    // 3. Read actions
    const twitterActions = await getActionsByWebsite('https://twitter.com');
    
    // 4. Update action
    await updateAction(action.id, {
      code: 'button[aria-label="Like"]'
    });

    // 5. Search
    const searchResults = await searchActions('like');

    // 6. Execute action for users
    const results = await findActionData('like', ['user1'], 'https://twitter.com');

    // 7. Delete
    await deleteAction(action.id);

  } finally {
    await disconnectDB();
  }
}
```

---

## Error Handling

All functions may throw errors. Always use try-catch:

```typescript
try {
  const action = await createAction({ ... });
} catch (error) {
  console.error('Failed to create action:', error);
}
```

---

## Database Connection

Always connect to the database before performing operations:

```typescript
import { connectDB, disconnectDB } from 'xplor';

await connectDB();
// ... perform operations
await disconnectDB();
```

import {
  connectDB,
  disconnectDB,
  getWebsiteActions,
  findActionData,
  createAction,
  getActionById,
  getAllActions,
  getActionsByWebsite,
  getActionByWebsiteAndName,
  updateAction,
  deleteAction,
  countActionsByWebsite,
  searchActions,
} from '../index.js';

export async function exampleUsage() {
  try {
    // Connect to database
    await connectDB();

    const websiteURL = 'https://twitter.com';

    // Example 1: Get actions from external API
    const actions = await getWebsiteActions(websiteURL);
    console.log('Available actions from API:', actions);

    // Example 2: Create a new action
    const newAction = await createAction({
      websiteURL: 'https://twitter.com',
      actionName: 'like',
      actionURL: 'https://twitter.com/like',
      code: 'button[data-testid="like"]',
    });
    console.log('Created action:', newAction);

    // Example 3: Get action by ID
    const actionById = await getActionById(newAction.id);
    console.log('Action by ID:', actionById);

    // Example 4: Get all actions
    const allActions = await getAllActions();
    console.log('All actions:', allActions);

    // Example 5: Get actions by website
    const twitterActions = await getActionsByWebsite(websiteURL);
    console.log('Twitter actions:', twitterActions);

    // Example 6: Get specific action by website and name
    const likeAction = await getActionByWebsiteAndName(websiteURL, 'like');
    console.log('Like action:', likeAction);

    // Example 7: Update an action
    const updatedAction = await updateAction(newAction.id, {
      code: 'button[aria-label="Like"]',
    });
    console.log('Updated action:', updatedAction);

    // Example 8: Count actions by website
    const count = await countActionsByWebsite(websiteURL);
    console.log('Twitter actions count:', count);

    // Example 9: Search actions
    const searchResults = await searchActions('like');
    console.log('Search results:', searchResults);

    // Example 10: Find action data for multiple users
    const userIds = ['user-id-1', 'user-id-2'];
    const results = await findActionData('like', userIds, websiteURL);
    console.log('Action execution results:', results);

    // Example 11: Delete an action
    await deleteAction(newAction.id);
    console.log('Deleted action');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await disconnectDB();
  }
}

// Uncomment to run
// exampleUsage();

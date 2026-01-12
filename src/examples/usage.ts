import { 
  connectDB, 
  disconnectDB, 
  getWebsiteActions,
  findActionData,
  getActionByWebsiteAndName,
  getAllActionsByWebsite
} from '../index.js';

export async function exampleUsage() {
  try {
    // Connect to database
    await connectDB();

    // Example 1: Get actions for a website
    const websiteURL = 'https://twitter.com';
    const actions = await getWebsiteActions(websiteURL);
    console.log('Available actions:', actions);

    // Example 2: Find action data for multiple users
    const userIds = ['user-id-1', 'user-id-2'];
    const actionName = 'like';
    const results = await findActionData(actionName, userIds, websiteURL);
    console.log('Action results:', results);

    // Example 3: Get specific action from database
    const savedAction = await getActionByWebsiteAndName(websiteURL, actionName);
    console.log('Saved action:', savedAction);

    // Example 4: Get all actions for a website
    const allActions = await getAllActionsByWebsite(websiteURL);
    console.log('All actions for website:', allActions);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await disconnectDB();
  }
}

// Uncomment to run
// exampleUsage();

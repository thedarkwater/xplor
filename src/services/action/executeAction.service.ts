import { prisma } from '../../config/db.js';
import { ENV } from '../../config/env.js';

interface BrowserConfig {
  provider: string;
  profilId: string;
}

interface ExecutePlaywrightRequest {
  playwright_actions: unknown[];
  browser: BrowserConfig;
  captcha_triggers: string[];
}

interface ExecutionResult {
  userId: string;
  success: boolean;
  data?: unknown;
  error?: string;
}

export async function executeAction(
  actionId: string,
  userIds: string[]
): Promise<ExecutionResult[]> {
  const darkwaterURL = ENV.DARKWATER_URL;
  
  // Get action from database
  const action = await prisma.action.findUnique({
    where: { id: actionId },
  });

  if (!action) {
    throw new Error(`Action with id ${actionId} not found`);
  }

  const results: ExecutionResult[] = [];

  // Execute for each user
  for (const userId of userIds) {
    try {
      // Code can be string or JSON object/array
      const playwrightActions = typeof action.code === 'string' 
        ? [action.code] 
        : Array.isArray(action.code) 
          ? action.code 
          : [action.code];

      const requestBody: ExecutePlaywrightRequest = {
        playwright_actions: playwrightActions,
        browser: {
          provider: 'gologin',
          profilId: userId,
        },
        captcha_triggers: ['confirm_code', 'captcha'],
      };

      const response = await fetch(`${darkwaterURL}/execute-playwright`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      // Log execution to database
      await prisma.actionExecution.create({
        data: {
          actionId,
          userId,
          success: response.ok,
          data: data || null,
          error: null,
        },
      });

      results.push({
        userId,
        success: response.ok,
        data,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Log failed execution to database
      await prisma.actionExecution.create({
        data: {
          actionId,
          userId,
          success: false,
          data: null,
          error: errorMessage,
        },
      });

      results.push({
        userId,
        success: false,
        error: errorMessage,
      });
    }
  }

  return results;
}

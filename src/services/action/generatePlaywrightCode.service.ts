import { prisma } from '../../config/db.js';
import { ENV } from '../../config/env.js';

interface BrowserConfig {
  provider: string;
  profilId: string;
  headless: boolean;
}

interface GenerateCodeRequest {
  prompt: string;
  browser: BrowserConfig;
  save_playwright_trace: boolean;
}

interface GenerateCodeResponseData {
  code?: string;
  [key: string]: unknown;
}

interface GenerateCodeResult {
  userId: string;
  success: boolean;
  data?: GenerateCodeResponseData;
  error?: string;
}

export async function generatePlaywrightCode(
  actionId: string,
  userArray: string[]
): Promise<GenerateCodeResult[]> {
  const darkwaterURL = ENV.DARKWATER_URL;
  
  // Get action from database
  const action = await prisma.action.findUnique({
    where: { id: actionId },
  });

  if (!action) {
    throw new Error(`Action with id ${actionId} not found`);
  }

  if (!action.actionURL) {
    throw new Error(`Action ${actionId} does not have an actionURL. Please run findActionURL first.`);
  }

  const results: GenerateCodeResult[] = [];

  for (const userId of userArray) {
    try {
      const requestBody: GenerateCodeRequest = {
        prompt: `va sur ${action.actionURL}, génère le code playwright pour faire l'action "${action.actionName}"`,
        browser: {
          provider: 'gologin',
          profilId: userId,
          headless: false,
        },
        save_playwright_trace: false,
      };

      const response = await fetch(`${darkwaterURL}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json() as GenerateCodeResponseData;

      if (response.ok && data.code) {
        // Update action with the generated code and log it
        const logEntry = {
          timestamp: new Date().toISOString(),
          step: 'generate-code',
          userId,
          data: {
            code: data.code,
          },
        };

        await prisma.action.update({
          where: { id: actionId },
          data: {
            code: data.code,
            actionLogs: {
              push: logEntry,
            },
          },
        });
      }

      results.push({
        userId,
        success: response.ok,
        data,
      });
    } catch (error) {
      results.push({
        userId,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return results;
}

import { prisma } from '../../config/db.js';
import { ENV } from '../../config/env.js';

interface BrowserConfig {
  provider: string;
  profilId: string;
  headless: boolean;
}

interface FindURLRequest {
  prompt: string;
  browser: BrowserConfig;
  save_playwright_trace: boolean;
}

interface FindURLResponseData {
  actionURL?: string;
  [key: string]: unknown;
}

interface FindURLResult {
  userId: string;
  success: boolean;
  actionId?: string;
  data?: FindURLResponseData;
  error?: string;
}

export async function findActionURL(
  actionName: string,
  userArray: string[],
  websiteURL: string
): Promise<FindURLResult[]> {
  const darkwaterURL = ENV.DARKWATER_URL;
  const results: FindURLResult[] = [];

  for (const userId of userArray) {
    try {
      const requestBody: FindURLRequest = {
        prompt: `va sur ${websiteURL}, trouves le lien permettant de faire l'action "${actionName}"`,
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

      const data = await response.json() as FindURLResponseData;

      let actionId: string | undefined;

      if (response.ok && data.actionURL) {
        // Save to database with actionURL but empty code
        const action = await prisma.action.create({
          data: {
            websiteURL,
            actionName,
            actionURL: data.actionURL,
            code: '', // Will be filled later by generatePlaywrightCode
          },
        });
        actionId = action.id;
      }

      results.push({
        userId,
        success: response.ok,
        actionId,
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

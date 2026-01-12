import { prisma } from '../../config/db.js';
import { ENV } from '../../config/env.js';

interface BrowserConfig {
  provider: string;
  profilId: string;
  headless: boolean;
}

interface ActionRequest {
  prompt: string;
  browser: BrowserConfig;
  save_playwright_trace: boolean;
}

interface ActionResponseData {
  actionURL?: string;
  code?: string;
  [key: string]: unknown;
}

interface ActionResult {
  userId: string;
  success: boolean;
  data?: ActionResponseData;
  error?: string;
}

export async function findActionData(
  actionName: string,
  userArray: string[],
  websiteURL: string
): Promise<ActionResult[]> {
  const baseURL = ENV.BASE_URL;
  const results: ActionResult[] = [];

  for (const userId of userArray) {
    try {
      const requestBody: ActionRequest = {
        prompt: `va sur ${websiteURL}, trouves le lien permettant de faire l'action "${actionName}"`,
        browser: {
          provider: 'gologin',
          profilId: userId,
          headless: false,
        },
        save_playwright_trace: true,
      };

      const response = await fetch(`${baseURL}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json() as ActionResponseData;

      if (response.ok && data) {
        await prisma.action.create({
          data: {
            websiteURL,
            actionName,
            actionURL: data.actionURL || '',
            code: data.code || '',
          },
        });
      }

      results.push({
        userId,
        success: response.ok,
        data: data as ActionResponseData,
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

export async function getActionByWebsiteAndName(websiteURL: string, actionName: string) {
  return prisma.action.findFirst({
    where: {
      websiteURL,
      actionName,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getAllActionsByWebsite(websiteURL: string) {
  return prisma.action.findMany({
    where: {
      websiteURL,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

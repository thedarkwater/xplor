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
  actionURLTypeVariable?: boolean;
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
  websiteURL: string,
  actionId?: string
): Promise<FindURLResult[]> {
  const darkwaterURL = ENV.DARKWATER_URL;
  const results: FindURLResult[] = [];

  // If actionId provided, verify it exists
  if (actionId) {
    const existingAction = await prisma.action.findUnique({
      where: { id: actionId },
    });

    if (!existingAction) {
      throw new Error(`Action with id ${actionId} not found`);
    }
  }

  for (const userId of userArray) {
    try {
      const requestBody: FindURLRequest = {
        prompt: `va sur ${websiteURL}, trouves le lien permettant de faire l'action "${actionName}". Essai de savoir si l'URL trouvée est generique (si elle peut varier ou pas, par ex en contenant un id autre que celui de l'utilisateur) Renvoie le resultat en JSON comme ca => results: { actionURL: string, actionURLTypeVariable: false  }"`,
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

      const rawData = await response.json() as any;
      
      console.log('Raw API response:', JSON.stringify(rawData, null, 2));
      
      // Handle different response formats
      let data: FindURLResponseData = {};
      
      // Try to extract from result.result (string format)
      if (rawData.result?.result && typeof rawData.result.result === 'string') {
        const resultString = rawData.result.result;
        console.log('Parsing result string:', resultString);
        
        // Extract JSON from string like: 'results: { actionURL: "...", actionURLTypeVariable: false }'
        const jsonMatch = resultString.match(/\{[^}]+\}/);
        if (jsonMatch) {
          try {
            // Clean and parse the JSON
            const jsonStr = jsonMatch[0]
              .replace(/actionURL:\s*"([^"]+)"/, '"actionURL": "$1"')
              .replace(/actionURLTypeVariable:\s*(true|false)/, '"actionURLTypeVariable": $1');
            const parsed = JSON.parse(jsonStr);
            data = parsed as FindURLResponseData;
            console.log('Parsed data:', data);
          } catch (e) {
            console.error('Failed to parse JSON from result string:', e);
          }
        }
      } else if (rawData.results) {
        // Format: {results: {actionURL: ..., actionURLTypeVariable: ...}}
        data = rawData.results as FindURLResponseData;
      } else if (rawData.actionURL) {
        // Format: {actionURL: ..., actionURLTypeVariable: ...}
        data = rawData as FindURLResponseData;
      }

      let resultActionId: string | undefined;

      if (response.ok && data.actionURL) {
        const logEntry = {
          timestamp: new Date().toISOString(),
          step: 'find-url',
          userId,
          data: {
            actionURL: data.actionURL,
            actionURLTypeVariable: data.actionURLTypeVariable ?? null,
          },
        };

        if (actionId) {
          // Update existing action
          const action = await prisma.action.update({
            where: { id: actionId },
            data: {
              actionURL: data.actionURL,
              actionURLTypeVariable: data.actionURLTypeVariable ?? null,
              actionLogs: {
                push: logEntry,
              },
            },
          });
          resultActionId = action.id;
        } else {
          // Create new action
          const action = await prisma.action.create({
            data: {
              websiteURL,
              actionName,
              actionURL: data.actionURL,
              actionURLTypeVariable: data.actionURLTypeVariable ?? null,
              code: null, // Will be filled later by generatePlaywrightCode
              actionLogs: [logEntry],
            },
          });
          resultActionId = action.id;
        }
      } else {
        // Log the issue for debugging
        console.error('Failed to save action:', {
          responseOk: response.ok,
          hasActionURL: !!data.actionURL,
          data,
        });
      }

      results.push({
        userId,
        success: response.ok,
        actionId: resultActionId,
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

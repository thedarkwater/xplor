import { ENV } from '../../config/env.js';

interface GeneratorPromptInput {
  prompt: string;
}

interface GeneratorPrompt {
  input: GeneratorPromptInput;
  models: string[];
  jsonKey: string;
  checkers: unknown[];
}

interface GeneratorRequest {
  prompts: GeneratorPrompt[];
}

export async function getWebsiteActions(websiteURL: string) {
  const generatorURL = ENV.GENERATOR_URL;
  
  const requestBody: GeneratorRequest = {
    prompts: [
      {
        input: {
          prompt: `quelles sont les actions qu'on peut faire sur facebook (par ex: liker, ajouter un amis, ajouter un groupe...). met dans un array d'action. Fais pareil avec ${websiteURL} et tiktok et renvoie un objet d'array en supprimant facebook`,
        },
        models: ['xai/grok-4'],
        jsonKey: 'name',
        checkers: [],
      },
    ],
  };

  const response = await fetch(generatorURL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error(`Generator API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
}

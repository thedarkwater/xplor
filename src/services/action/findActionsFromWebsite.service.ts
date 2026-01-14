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
  const username = ENV.GENERATOR_USERNAME;
  const password = ENV.GENERATOR_PASSWORD;
  
  const requestBody: GeneratorRequest = {
    prompts: [
      {
        input: {
          prompt: `quelles sont les actions qu'on peut faire sur facebook (par ex: liker, ajouter un amis, rechercher des contacts, rechercher des publication, follow des pages, ajouter un groupe...). met dans un array d'action. Fais pareil avec ${websiteURL} et tiktok et renvoie un objet d'array en supprimant facebook`,
        },
        models: ['xai/grok-4'],
        jsonKey: 'actionsList',
        checkers: [],
      },
      {
        input: {
          prompt: `Pour chacune des <% actionsList %>, précises si il y a besoin de contenu supplementaire (par ex il y a besoin de texte pour un commentaire ou d'une image pour une publication) en transformant l'objet en array d'objet [{actionName: 'comment', extraContent: true, extraContentType: 'text'}]`,
        },
        models: ['xai/grok-4'],
        jsonKey: 'name',
        checkers: [],
      },
    ],
  };

  const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');

  const response = await fetch(generatorURL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': authHeader,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error(`Generator API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
}

import { createOpenRouter } from '@openrouter/ai-sdk-provider';

import { OPENROUTER_API_KEY, OPENROUTER_APP_NAME, OPENROUTER_APP_URL } from '../constants/environments';
import { createOpenRouterClient } from '../lib/open-router';

export const openRouterAiSdkProvider = createOpenRouter({
  apiKey: OPENROUTER_API_KEY,
  headers: {
    'HTTP-Referer': OPENROUTER_APP_URL,
    'X-Title': OPENROUTER_APP_NAME,
  },
});

export const openRouterClient = createOpenRouterClient({
  apiKey: OPENROUTER_API_KEY,
  appUrl: OPENROUTER_APP_URL,
  appName: OPENROUTER_APP_NAME,
});

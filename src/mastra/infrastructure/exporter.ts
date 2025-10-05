import { LangfuseExporter } from '@mastra/langfuse';

import { ENVIRONMENT, LANGFUSE_BASE_URL, LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY } from '../constants/environments';

export const langfuseExporter = new LangfuseExporter({
  publicKey: LANGFUSE_PUBLIC_KEY,
  secretKey: LANGFUSE_SECRET_KEY,
  baseUrl: LANGFUSE_BASE_URL,
  options: {
    environment: ENVIRONMENT,
  },
});

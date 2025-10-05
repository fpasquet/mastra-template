import type { LogLevel } from '@mastra/loggers';

export const ENVIRONMENT = process.env.NODE_ENV ?? 'production';
export const DATABASE_URL = process.env.DATABASE_URL as string;

/**
 * The log level to use for logging. The possible values are 'fatal', 'error',
 * 'warn', 'info', 'debug', 'trace', and 'silent'.
 */
export const LOG_LEVEL = (process.env.LOG_LEVEL as LogLevel) ?? 'info';

/**
 * These environment variables are used to configure the OpenRouter client.
 * @see https://docs.openrouter.ai/docs/ai-sdk-provider/overview
 */
export const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY as string;
export const OPENROUTER_APP_URL = process.env.OPENROUTER_APP_URL as string;
export const OPENROUTER_APP_NAME = process.env.OPENROUTER_APP_NAME as string;

/**
 * Environment variables used to configure the observability exporter.
 * @see https://mastra.ai/docs/mastra-core/observability/exporters/langfuse
 */
export const OBSERVABILITY_EXPORTER = process.env.OBSERVABILITY_EXPORTER ?? 'local';
export const LANGFUSE_PUBLIC_KEY = process.env.LANGFUSE_PUBLIC_KEY as string;
export const LANGFUSE_SECRET_KEY = process.env.LANGFUSE_SECRET_KEY as string;
export const LANGFUSE_BASE_URL = process.env.LANGFUSE_BASE_URL ?? 'https://cloud.langfuse.com';

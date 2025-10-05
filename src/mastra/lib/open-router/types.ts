import type { AISpan, TracingContext, AISpanType } from '@mastra/core/ai-tracing';
import type OpenAI from 'openai';

export type BaseGenerationInput = {
  type: 'generate-text' | 'generate-structured-data';
  model: string;
  messages: OpenAI.ChatCompletionCreateParamsNonStreaming['messages'];
  parameters?: Omit<OpenAI.ChatCompletionCreateParamsNonStreaming, 'model' | 'messages' | 'response_format'>;
  tracingContext?: TracingContext;
};

export type GenerationInput =
  | (BaseGenerationInput & {
      type: 'generate-text';
      responseFormat?: never;
    })
  | (BaseGenerationInput & {
      type: 'generate-structured-data';
      responseFormat: OpenAI.ResponseFormatJSONSchema;
    });

export type GenerationOutput<T = string> = {
  output: T;
  llmSpan?: AISpan<AISpanType.LLM_GENERATION>;
};

export interface OpenRouterConfig {
  apiKey: string;
  appUrl: string;
  appName: string;
  baseURL?: string;
}

import type { ZodType } from 'zod';

import { AISpanType } from '@mastra/core/ai-tracing';
import OpenAI from 'openai';
import { z } from 'zod';

import type { OpenRouterConfig, GenerationInput, GenerationOutput, BaseGenerationInput } from './types';

export interface OpenRouterClient {
  generateStructuredData: <T extends ZodType>(
    input: Omit<BaseGenerationInput, 'type'> & { schema: T }
  ) => Promise<GenerationOutput<z.output<T>>>;
  generateText: (generationInput: Omit<BaseGenerationInput, 'type'>) => Promise<GenerationOutput>;
}

export const createOpenRouterClient = (config: OpenRouterConfig): OpenRouterClient => {
  const OPENROUTER_BASE_URL = config.baseURL ?? 'https://openrouter.ai/api/v1';
  const openai = new OpenAI({
    baseURL: OPENROUTER_BASE_URL,
    apiKey: config.apiKey,
    defaultHeaders: {
      'HTTP-Referer': config.appUrl,
      'X-Title': config.appName,
    },
  });

  const prepareGeneration = async ({
    type,
    model,
    messages,
    parameters,
    responseFormat,
    tracingContext,
  }: GenerationInput): Promise<GenerationOutput> => {
    const llmSpan = tracingContext?.currentSpan?.createChildSpan({
      type: AISpanType.LLM_GENERATION,
      name: `llm:${type}`,
      input: {
        messages,
        responseFormat,
      },
      attributes: {
        model,
        provider: 'openrouter.chat',
        streaming: false,
      },
    });

    const completion = await openai.chat.completions.create({
      model,
      messages,
      response_format: responseFormat,
      ...parameters,
    });

    if (!completion.usage || !completion.choices?.[0]?.message?.content) {
      const error = new Error('LLM response missing content or usage.');
      llmSpan?.error({ error });
      throw error;
    }

    const output = completion.choices[0].message.content;
    llmSpan?.end({
      output,
      attributes: {
        ...llmSpan?.attributes,
        finishReason: 'stop',
        usage: {
          inputTokens: completion.usage.prompt_tokens,
          outputTokens: completion.usage.completion_tokens,
          totalTokens: completion.usage.total_tokens,
          reasoningTokens: completion.usage.completion_tokens_details?.reasoning_tokens,
          cachedInputTokens: completion.usage.prompt_tokens_details?.cached_tokens,
        },
      },
    });

    return {
      output,
      llmSpan,
    };
  };

  const generateStructuredData = async <T extends ZodType>({
    schema,
    ...generationInput
  }: Omit<BaseGenerationInput, 'type'> & { schema: T }): Promise<GenerationOutput<z.output<T>>> => {
    const jsonSchema = z.toJSONSchema(schema, {
      io: 'input',
      unrepresentable: 'any',
      override: (ctx) => {
        const def = ctx.zodSchema._zod.def;
        if (def.type === 'date') {
          ctx.jsonSchema.type = 'string';
          ctx.jsonSchema.format = 'date';
        }

        if (def.type === 'nullable') {
          (ctx.jsonSchema.type as unknown) = ctx.jsonSchema.anyOf?.map((value) => value.type);
          const jsonSchemaEnum = ctx.jsonSchema.anyOf?.find((value) => Boolean(value.enum));
          if (jsonSchemaEnum) {
            ctx.jsonSchema.enum = jsonSchemaEnum.enum;
          }

          delete ctx.jsonSchema.anyOf;
        }

        if (def.type === 'object') {
          ctx.jsonSchema.additionalProperties = false;
          ctx.jsonSchema.required = Object.keys(def.shape);
        }
      },
      target: 'draft-7',
    });

    const { output, llmSpan } = await prepareGeneration({
      type: 'generate-structured-data',
      ...generationInput,
      parameters: {
        ...(generationInput?.parameters ?? {}),
        temperature: generationInput?.parameters?.temperature ?? 0,
      },
      responseFormat: {
        type: 'json_schema',
        json_schema: {
          name: 'structured_data',
          strict: true,
          schema: jsonSchema,
        },
      },
    });

    return {
      output: schema.parse(JSON.parse(output)),
      llmSpan,
    };
  };

  const generateText = async (generationInput: Omit<BaseGenerationInput, 'type'>): Promise<GenerationOutput> => {
    return prepareGeneration({
      type: 'generate-text',
      ...generationInput,
    });
  };

  return {
    generateStructuredData,
    generateText,
  };
};

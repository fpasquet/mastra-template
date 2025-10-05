import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { z } from 'zod';

const openaiCreateMock = vi.fn();
vi.mock('openai', () => {
  return {
    default: class {
      chat = { completions: { create: openaiCreateMock } };
    },
  };
});

import type { OpenRouterConfig } from './types';

import { createOpenRouterClient } from './open-router';

const mockOptionsOpenRouter: OpenRouterConfig = {
  apiKey: 'test-key',
  appUrl: 'https://example.com',
  appName: 'Example',
};

describe('createOpenRouterClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('returns an object with expected methods', () => {
    const client = createOpenRouterClient(mockOptionsOpenRouter);

    expect(client).toHaveProperty('generateStructuredData');
    expect(client).toHaveProperty('generateText');
  });

  describe('generateText', () => {
    it('calls OpenAI with provided inputs and returns the text content', async () => {
      const client = createOpenRouterClient(mockOptionsOpenRouter);

      const mockedResponse = {
        choices: [{ message: { content: 'Hello world' } }],
        usage: {
          prompt_tokens: 11,
          completion_tokens: 2,
          total_tokens: 13,
          completion_tokens_details: { reasoning_tokens: 0 },
          prompt_tokens_details: { cached_tokens: 0 },
        },
      } as const;

      openaiCreateMock.mockResolvedValueOnce(mockedResponse);

      const model = 'openrouter/test-model';
      const messages = [{ role: 'user' as const, content: 'Say hello' }];

      const { output, llmSpan } = await client.generateText({
        model,
        messages,
      });

      expect(openaiCreateMock).toHaveBeenCalledTimes(1);
      expect(openaiCreateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          model,
          messages,
        })
      );

      expect(output).toBe('Hello world');
      expect(llmSpan).toBeUndefined();
    });

    it('throws when OpenAI response is missing usage or content', async () => {
      const client = createOpenRouterClient(mockOptionsOpenRouter);

      openaiCreateMock.mockResolvedValueOnce({
        choices: [{ message: { content: undefined } }],
        usage: {
          prompt_tokens: 1,
          completion_tokens: 1,
          total_tokens: 2,
        },
      });

      await expect(
        client.generateText({
          model: 'openrouter/test-model',
          messages: [{ role: 'user' as const, content: 'Test' }],
        })
      ).rejects.toThrowError('LLM response missing content or usage.');

      openaiCreateMock.mockResolvedValueOnce({
        choices: [{ message: { content: 'Some text' } }],
        usage: undefined,
      });

      await expect(
        client.generateText({
          model: 'openrouter/test-model',
          messages: [{ role: 'user' as const, content: 'Test' }],
        })
      ).rejects.toThrowError('LLM response missing content or usage.');
    });
  });

  describe('generateStructuredData', () => {
    it('enforces deterministic temperature=0 by default and returns parsed structured data', async () => {
      const client = createOpenRouterClient(mockOptionsOpenRouter);

      const schema = z.object({
        title: z.string(),
        count: z.number().int().nullable(),
      });

      const structuredPayload = { title: 'Example', count: 5 };
      const mockedResponse = {
        choices: [{ message: { content: JSON.stringify(structuredPayload) } }],
        usage: {
          prompt_tokens: 20,
          completion_tokens: 10,
          total_tokens: 30,
          completion_tokens_details: { reasoning_tokens: 0 },
          prompt_tokens_details: { cached_tokens: 0 },
        },
      };

      openaiCreateMock.mockResolvedValueOnce(mockedResponse);

      const model = 'openrouter/structured-model';
      const messages = [{ role: 'user' as const, content: 'Produce structured data' }];

      const result = await client.generateStructuredData({
        model,
        messages,
        schema,
      });

      expect(openaiCreateMock).toHaveBeenCalledTimes(1);
      const callArg = openaiCreateMock.mock.calls[0]?.[0] as Record<string, unknown>;

      expect(callArg).toMatchObject({
        model,
        messages,
        temperature: 0,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'structured_data',
            strict: true,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            schema: expect.any(Object),
          },
        },
      });

      expect(result.output).toEqual(structuredPayload);
      expect(result.llmSpan).toBeUndefined();
    });

    it('respects provided parameters but still forces temperature default when undefined', async () => {
      const client = createOpenRouterClient(mockOptionsOpenRouter);

      const schema = z.object({
        name: z.string(),
      });

      const structuredPayload = { name: 'Ada Lovelace' };
      openaiCreateMock.mockResolvedValueOnce({
        choices: [{ message: { content: JSON.stringify(structuredPayload) } }],
        usage: {
          prompt_tokens: 5,
          completion_tokens: 5,
          total_tokens: 10,
        },
      });

      await client.generateStructuredData({
        model: 'openrouter/structured',
        messages: [{ role: 'user' as const, content: 'Name only' }],
        schema,
        parameters: {
          top_p: 0.9,
        },
      });

      expect(openaiCreateMock).toHaveBeenCalledTimes(1);
      expect(openaiCreateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          top_p: 0.9,
          temperature: 0,
        })
      );
    });

    it('throws when OpenAI returns missing usage or missing content', async () => {
      const client = createOpenRouterClient(mockOptionsOpenRouter);
      const schema = z.object({ ok: z.boolean() });

      openaiCreateMock.mockResolvedValueOnce({
        choices: [{ message: { content: JSON.stringify({ ok: true }) } }],
        usage: undefined,
      });

      await expect(
        client.generateStructuredData({
          model: 'openrouter/structured',
          messages: [{ role: 'user' as const, content: 'ok?' }],
          schema,
        })
      ).rejects.toThrowError('LLM response missing content or usage.');

      openaiCreateMock.mockResolvedValueOnce({
        choices: [{ message: { content: undefined } }],
        usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
      });

      await expect(
        client.generateStructuredData({
          model: 'openrouter/structured',
          messages: [{ role: 'user' as const, content: 'ok?' }],
          schema,
        })
      ).rejects.toThrowError('LLM response missing content or usage.');
    });
  });
});

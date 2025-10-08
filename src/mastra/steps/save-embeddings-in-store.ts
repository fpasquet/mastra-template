import { createStep } from '@mastra/core';
import z from 'zod';

import { saveEmbeddings } from '../lib/libsql/libsql';
import { metadataSchema } from '../schemas/metadata-schema';

export const saveEmbeddingsInStore = createStep({
  id: 'save-embeddings-in-store',
  description: 'Save the given embedded vectors in store',
  inputSchema: z.object({
    vectors: z.array(z.array(z.number())).describe('Embeddings'),
    dimension: z.number().int().positive().optional().describe('Embedding dimensionality'),
    metadata: z.array(metadataSchema).describe('Documents Metadata'),
  }),
  outputSchema: z.object({
    result: z.string(),
  }),
  execute: async ({ inputData }) => {
    const { vectors, dimension, metadata } = inputData;

    await saveEmbeddings(vectors, dimension ?? 0, metadata);

    return { result: 'OK' };
  },
});

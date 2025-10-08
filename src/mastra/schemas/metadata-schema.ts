import z from 'zod';

export const metadataSchema = z
  .object({
    source: z.string().optional(),
    chunkText: z.string().optional(),
  })
  .describe('Metadata of a document chunk');

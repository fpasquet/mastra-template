import { z } from 'zod';

import { metadataSchema } from './metadata-schema';

export const chunkSchema = z
  .object({
    text: z.string(),
    metadata: metadataSchema,
  })
  .describe('Piece of chunk from a document');

import { createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';

import { generateEmbeddings } from '../steps/generate-embeddings';
import { saveEmbeddingsInStore } from '../steps/save-embeddings-in-store';
import { transformFileIntoChunks } from '../steps/transform-file-into-chunks';

export const embedDocumentWorflow = createWorkflow({
  id: 'embed-document-worflow',
  inputSchema: z.object({
    fileName: z.string().describe('The document file name to embed'),
  }),
  outputSchema: z.object({
    result: z.string(),
  }),
})
  .then(transformFileIntoChunks)
  .then(generateEmbeddings)
  .then(saveEmbeddingsInStore)
  .commit();
